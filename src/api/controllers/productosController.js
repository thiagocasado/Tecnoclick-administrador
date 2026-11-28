import Producto from "../models/Producto.js";

export async function listarProductos(req,res) {
    try {
       const pagina = Number(req.query.page || 1);
        const offset = (pagina - 1) * 6;
        console.log(offset);
        
        const categoria = req.query.categoria;
        const productos = await Producto.obtenerActivos(offset,categoria);
        res.json(productos);
    } 
    
    catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje:"No se pudieron obtener los productos"
        })

    }
}
export async function listarCategorias(req, res) {
    try{
        const categorias = await Producto.obtenerCategoriasActivas();
        res.json(categorias);
    } catch(error){
        console.error(error);
        res.status(500).json({
            mensaje: "no se pudieron obtener categorias"
        })
        
    }
}
// envia los prod de la bdd y los envia a la vista EJS
export async function mostrarProductos(req, res){
    try{
        // trae los productos de la bdd
        const productos = await Producto.obtenerTodos();
        // renderiza la vista productos.ejs y le manda los productos obtenidos
        res.render("productos",{productos: productos});
    }catch(error){
        console.error(error);
        res.status(500).send("error al cargar los productos")
    }
}