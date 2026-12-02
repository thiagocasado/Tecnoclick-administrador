// importa el modelo paralas consultas sql
import Pedido from "../models/pedidos.js";
//importa la conexion mysql
import db from "../database/db.js";
// importa la libreria q permite crear archivos excel
import ExcelJS from "exceljs";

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