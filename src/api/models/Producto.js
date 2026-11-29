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



export default{
    obtenerTodos,
    obtenerActivos,
    obtenerCategoriasActivas,
    obtenerActivoPorId
}