// importa el modelo que consulta los productos en mysql
import Producto from "../models/Producto.js";
// importa el pool que usamos para hacer consultas a mysql
import db from "../database/db.js";
// importa los metodos que guardan el pedido y sus productos
import Pedido from "../models/pedidos.js";
// impórta la libreria que permite crear archiovos excel
import ExcelJS from "exceljs";
// busca los precios yS prepara los datos que vamos a guardar
async function prepararPedido(conexion,productos) {
    // empieza el total de la compra en cero
    let total = 0;

    // guarda los datos de cada producto para el detalle del pedido
    const detalle = [];

    // item es una entrada del carrito con id y cantidad
    for (let item of productos){
        //busca el producto activo y toma su precio desde mysql
        const producto = await Producto.obtenerActivoPorId(conexion, item.id);

        // frena la preparacion si el producto no esta disponible
        if(!producto){
            return null;
        }
        // convierte el precio de mysql a un numero para hacer la cuenta
        const precioUnitario = Number(producto.precio);

        // suma el precio de todas las unidades de este producto
        total += precioUnitario * item.cantidad;

        // guarda los datos que despues van a la tabla detalle pedido
        detalle.push({
            productoId: producto.id,
            nombre: producto.nombre,
            cantidad: item.cantidad,
            precioUnitario: precioUnitario
        });
    }
    // devuelve el total y los datos de los productos de la compra
    return {total,detalle};
}

// recibe un pedido que ya paso por el middleware de validacion
export async function crearPedido(req, res) {
    // toma el nombre y los productos que mando el carrito
    const {cliente, productos} = req.body;

    try{
        //busca los precios en mysql y calcula el total
        const preparado = await prepararPedido(db,productos);

        // null indica que uno de los productos no esta disponible
        if (!preparado){
            // el 400 indica que el pedido incluye un producto que no esta disponible
            return res.status(400).json({mensaje: "hay un producto que ya no esta disponible"});

        }
        // guarda la compra una vez y recupera el id que genero mysql
        const pedidoId = await Pedido.crear(db, cliente.trim(), preparado.total);

        // guarda una fila por producto usando siempre el mismo id de pedido
        for (let item of preparado.detalle){
            await Pedido.agregarDetalle(
                db,
                pedidoId,
                item.productoId,
                item.cantidad,
                item.precioUnitario
            );
        }
        // recupera la compra con la fecha que guardo mysql
        const pedidoGuardado = await Pedido.buscarPorId(db, pedidoId);
        // responde con los datos que necesita el frontend para mostrar el ticket
        // el 201 indica que el pedido se creo y se devuelve el ticket
        return res.status(201).json({
            pedidoId,
            cliente:pedidoGuardado.cliente,
            fecha: pedidoGuardado.fecha,
            total: preparado.total,
            productos: preparado.detalle
        });


    }catch (error){
        console.error(error);
        // avisa al cliente que hubo un error al guardar
        // el 500 indica que el servidor no pudo guardar el pedido
        return res.status(500).json({mensaje: "no se pudo guardar el pedido"});
    }
}
//responde con las ventas y los productos de cada venta
export async function listarVentas(req,res) {
    try {
        const ventas = await Pedido.listarConProductos(db);
        
        //el 200 indica q la consulta salio bien
        // el 200 indica que la consulta de ventas salio bien
        return res.status(200).json(ventas);
    } catch (error) {
        //muestra el error en la terminal del servidor
        console.error(error);
        
        //el 500 indica que el servidor no pudo consultar las ventas
        // el 500 indica que el servidor no pudo consultar las ventas
        return res.status(500).json({mensaje: "no se pudieron consultar las ventas"})
    }
}
//genera el archivo excel 
export async function exportarVentasExcel(req,res){
    try{
        
        // crea un nuevo libro excel
        const libro = new ExcelJS.Workbook();
        // crea una hoja dentro del archivo excel
        const hoja = libro.addWorksheet("Ventas");
        // obtiene los detalles de las ventas desde mysql
        const ventas = await Pedido.listarConProductos(db);
        // encabezados de las columndas
        hoja.addRow([
            "Pedido",
            "Cliente",
            "Fecha",
            "Producto id",
            "Cantidad",
            "Precio unitario"
        ])

        // primer for que recorre los pedidos de cada venta
        for (let pedido of ventas){
            // segundo for que recorre los productos de cada pedido
            for (let producto of pedido.productos){
                // agrega una fila con los datos de la venta
                hoja.addRow([
                    pedido.id,
                    pedido.cliente,
                    pedido.fecha,
                    producto.producto_id,
                    producto.cantidad,
                    producto.precio_unitario,
                ])
            }
        }
        hoja.columns.forEach(columna => {
            columna.width = 20;
        })
        // le dice al navgador que la respuesta sera un excel descargable
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        // indica el nombre del archivo descargado
        res.setHeader(
            "Content-Disposition",
            "attachment; filename=ventas.xlsx"
        )
        // escribe el excell y lo envia al navegador
        await libro.xlsx.write(res);
        // corta la respuesta http
        res.end();
    }catch(error){
        //muestra error en la terminal
        console.error(error);
        // mensaje informativo
        return res.status(500).json({
            mensaje:"no se pudo generar el archivo excel"
        });
    }
}
