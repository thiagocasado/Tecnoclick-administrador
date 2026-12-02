import db from "../database/db.js";

async function obtenerTodos(){
    const [productos] = await db.query(
        "select * from productos"
    );
    return productos;
}
async function obtenerActivos(offset = 0, categoria){
    let sql = "select *from productos where activo = 1";
    const valores = [];

    if (categoria){
        sql += " and categoria = ?";
        valores.push(categoria);
    }
    sql += " order by id limit 6 offset ?";
    valores.push(offset);
    const [productos] = await db.query(sql,valores);
    return productos;
}

// obtiene los productos de una pag filtrando productos si corresponde
async function obtenerPaginados(categoria, offset){
    let sql = "select * from productos ";
    const valores = [];

    // sis se selecciono una categoria agrega el filtro
    if(categoria){
        sql += "where categoria = ? ";
        valores.push(categoria)
    }
    //ordena por id y trae 6 productos
    sql += "order by id limit 6 offset ?"
    valores.push(offset);

    const [productos] = await db.query(sql,valores);

    return productos;
}

async function existenMasProductos(categoria,offset){
    let sql = "select * from productos ";
    const valores = [];

    // sis se selecciono una categoria agrega el filtro
    if(categoria){
        sql += "where categoria = ? ";
        valores.push(categoria)
    }
    // busca unm producto despues de los 6 mostrados
    sql += "order by id limit 1 offset ?"
    valores.push(offset + 6);

    const [productos] = await db.query(sql, valores)

    //devuelve tru si encontro y false si no
    return productos.length > 0;
}

async function  obtenerCategoriasActivas() {
    const [categorias] = await db.query(
        "select distinct categoria from productos where activo = 1"
    );
    return categorias;    
}
// busca un producto activo para tomar su precio desde mysql
async function obtenerActivoPorId(conexion,id) {
    // toma la lista de filas que devuelve la consulta
    const [productos] = await conexion.query(
        // busca por id y exige que el producto siga activo
        "SELECT id, nombre,precio FROM productos WHERE id = ? and activo = 1",
        [id]
    );
    return productos[0];
}

// recibe los datos del producto y los guarda en mysql
async function crearProducto(nombre, categoria, precio, rutaImagen) {
    // indica las columnas que vamos a completar
    // activo vale uno para que el producto nuevo aparezca en la tienda
    const sql = "INSERT INTO productos (nombre, categoria, precio, imagen, activo) VALUES (?, ?, ?, ?, 1)";

    // pasa un valor por cada signo de pregunta en el mismo orden
    // await espera a que mysql termine de guardar el producto
    await db.query(sql, [nombre, categoria, precio, rutaImagen]);
}
// busca por id el producto que el administrador quiere editar
async function buscarPorId(id) {
    // el signo de pregunta recibe el id del producto elegido
    const sql = "SELECT id, nombre, categoria, precio, imagen FROM productos WHERE id = ?";

    // espera la consulta y toma la lista de filas que devuelve mysql
    const [productos] = await db.query(sql, [id]);

    // devuelve el producto encontrado o undefined si el id no existe
    return productos[0];
}

// guarda los cambios del producto elegido en el panel
async function actualizarProducto(id, nombre, categoria, precio, rutaImagen) {
    // set indica que datos se modifican
    // where hace que solo cambie el producto con el id indicado
    const sql = "UPDATE productos SET nombre = ?, categoria = ?, precio = ?, imagen = ? WHERE id = ?";

    // cada valor corresponde a un signo de pregunta en el mismo orden
    // el id va al final porque corresponde al signo de pregunta del where
    await db.query(sql, [nombre, categoria, precio, rutaImagen, id]);
}

// cambia el estado del producto elegido en el panel
async function cambiarEstado(id, activo) {
    // set indica que solo cambia la columna activo
    // where limita el cambio al producto con ese id
    const sql = "UPDATE productos SET activo = ? WHERE id = ?";

    // el primer signo de pregunta recibe cero o uno
    // el segundo recibe el id del producto elegido
    await db.query(sql, [activo, id]);
}

export default{
    obtenerTodos,
    obtenerActivos,
    obtenerCategoriasActivas,
    obtenerActivoPorId,
    obtenerPaginados,
    existenMasProductos,
    crearProducto,
    buscarPorId,
    actualizarProducto,
    cambiarEstado
}