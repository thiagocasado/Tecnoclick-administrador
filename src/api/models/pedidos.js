//guarda la fila principal del pedido y devuleve el id generado
async function crear(conexion,cliente,total) {
    const [resultado] = await conexion.query(
         // mysql genera el id y completa la fecha automaticamente
        "INSERT INTO pedidos(cliente,total) VALUES (?,?)",
         // el primer signo de pregunta recibe cliente y el segundo recibe total
        [cliente,total]
    );
    // devuelve el id que mysql le asigno al pedido
    // ese id se va a usar al guardar cada producto de la compra
    return resultado.insertId;
}

// guarda un producto comprado dentro de un pedido
async function agregarDetalle(conexion,pedidoId,productoId,cantidad,precioUnitario) {
     // usa la misma conexion con la que guardamos el pedido
    await conexion.query(
        // indica las columnas que se van a completar
        "INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES(?,?,?,?)",
        // asigna los valores a los signos de pregunta en el mismo orden
        [pedidoId,productoId,cantidad,precioUnitario]
    );
}
// busca la compra que acabamos de guardar
async function buscarPorId(conexion,pedidoId) {
    // toma la lista de filas que devuelve mysql
    const [pedidos] = await conexion.query(
    // trae los datos del pedido con la fecha que genero mysql
    "SELECT id, cliente,total, fecha FROM pedidos WHERE id = ?",
        [pedidoId]
    );
    // devuelve la primera fila de la consulta
    return pedidos[0];
}

// lista las compras junto con los productos de cada una
async function listarConProductos(conexion) {
    // trae todas las compras ordenadas por id
    const [pedidos] = await conexion.query(
    // select indica las columnas que queremos traer
    // from pedidos indica la tabla de la que salen los datos
    // order by id ordena las compras de menor a mayor por id
        "SELECT id,cliente,fecha, total FROM pedidos ORDER BY id",
    );
    //en cada vuelta pedido contiene una compra
    for(let pedido of pedidos){
        //busca los productos que pertenecen a esta compra
        const [productos] = await conexion.query(
            // trae el id del producto y la cantidad y el precio por unidad
            // from detalle_pedido indica la tabla donde se guardan esos datos
            // where deja solo las filas que pertenecen al pedido de esta vuelta
            "SELECT producto_id, cantidad, precio_unitario FROM detalle_pedido WHERE pedido_id =?",
            [pedido.id]
        );
        //agrega la lista de producots al objeto del pedido
        pedido.productos = productos;
    }
    return pedidos;
}

export default {crear, agregarDetalle, buscarPorId,listarConProductos};