
import Producto from "../models/Producto.js";

// recibe el get del catalogo y responde con los productos de la pagina pedida
export async function listarProductos(req, res) {
    try {
        // req query tiene los datos que vienen despues del signo de pregunta en la url
        ///api/productos?page=2
        // si no viene page usamos la pagina uno
        // number convierte el texto de la pagina a un numero
        const pagina = Number(req.query.page || 1);

        // offset indica cuantos productos saltar antes de mostrar esta pagina
        // restamos uno porque en la primera pagina no hay que saltar productos
        // multiplicamos por seis porque mostramos seis productos por pagina
        const offset = (pagina - 1) * 6;

        // muestra el offset en la terminal del servidor para comprobar la paginacion
        console.log(offset);

        // lee la categoria de la url si el cliente eligio un filtro
        ///api/productos?page=2&categoria=Teclados
        const categoria = req.query.categoria;

        // llama al modelo para consultar los productos activos en mysql
        // await espera los datos antes de responder al navegador
        const productos = await Producto.obtenerActivos(offset, categoria);

        // envia los productos en formato json al frontend
        res.json(productos);
    } catch (error) {
        // muestra el error tecnico en la terminal del servidor
        console.error(error);

        // devuelve un 500 si el servidor no pudo obtener los productos
        res.status(500).json({
            mensaje: "No se pudieron obtener los productos"
        });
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
/*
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
}*/

// envia los prod de la bdd y los envia a la vista EJS
export async function mostrarProductos(req,res){
    try{
        //obtiene el numero de pagina solicitado
        // usa "|| 1" por si no viene page en la URL
        const pagina = Number(req.query.page || 1)
        
        //calcula cuantos productos debe saltear mysql
        const offset = (pagina - 1) * 6;

        // lee la categoria de la URL si el administradoraplico un filtro
        // si no gat categoria seleccionada muestra toda la tabla
        const categoria = req.query.categoria || "";   
    
        // obtiene los productos correspondientes a la pagina y categoria
        const productos = await Producto.obtenerPaginados(categoria, offset);
        //obtiene las categorias disponibles para mostar los otones de filtro
        const categorias = await Producto.obtenerCategoriasActivas();
        // verifica si hay productos para mostar en la pag siguiente
        const haySiguiente = await Producto.existenMasProductos(categoria, offset)

        //renderiza productos.ejs y le envia los datos necesarios
        res.render("productos", {
            productos: productos,
            pagina: pagina,
            categoria: categoria,
            categorias:categorias,
            haySiguiente:haySiguiente
        });
    }catch(error){
        console.log(error);
        // informa del error
        res.status(500).send("error al cargar los productos")
    }
}


// recibe los datos del formulario despues de la validacion
export async function guardarProducto(req, res) {
    // toma los campos que envio el formulario
    const { nombre, categoria, precio, imagen } = req.body;

    try {
        // agrega la ruta que express usa para servir las imagenes
        const rutaImagen = "/images/" + imagen.trim();

        // quita los espacios de los extremos del nombre y convierte el precio
        // await espera a que el modelo termine de guardar el producto en mysql
        await Producto.crearProducto(nombre.trim(), categoria, Number(precio), rutaImagen);

        // vuelve al listado para que se vea el producto que se acaba de guardar
        return res.redirect("/productos");
    } catch (error) {
        // muestra el motivo del error en la terminal del servidor
        console.error(error);

        // el 500 avisa que el servidor no pudo guardar el producto
        return res.status(500).json({ mensaje: "No se pudo guardar el producto" });
    }
}

// abre la pantalla y le pasa el id del producto a la vista
export  async function mostrarEditarProducto(req, res) {
    // lee el id de la direccion y lo convierte a numero
    const id = Number(req.params.id);

    // devuelve un 400 si el id no es un entero positivo
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send("El ID del producto no es válido");
    }

    // busca el producto para completar el formulario de edicion
    const producto = await Producto.buscarPorId(id);

    // devuelve un 404 si no existe un producto con ese id
    if (!producto) {
    return res.status(404).send("Producto no encontrado");
}

// envia a ejs los datos que usa el formulario
return res.render("editarProducto", { producto });
}

// devuelve los datos del producto que el administrador quiere editar
export async function obtenerProductoPorId(req, res) {
    // toma el id de la direccion y lo convierte de texto a numero
    const id = Number(req.params.id);

    // devuelve un 400 si el id no es un entero positivo
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ mensaje: "El ID del producto no es válido" });
    }

    try {
        // espera a que el modelo busque el producto en mysql
        const producto = await Producto.buscarPorId(id);

        // devuelve un 404 si no existe un producto con ese id
        if (!producto) {
            return res.status(404).json({ mensaje: "Producto no encontrado" });
        }

        // envia al navegador los datos que se van a mostrar en el formulario
        return res.status(200).json(producto);
    } catch (error) {
        // muestra en la terminal el detalle del problema
        console.error(error);

        // devuelve un 500 si el servidor no pudo realizar la consulta
        return res.status(500).json({ mensaje: "No se pudo consultar el producto" });
    }
}

// recibe los cambios del formulario de edicion
export async function guardarCambiosProducto(req, res) {
    // toma el id de la direccion y lo convierte a numero
    const id = Number(req.params.id);

    // devuelve un 400 si el id no es un entero positivo
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send("El ID del producto no es válido");
    }

    // toma los campos que envio el formulario
    const { nombre, categoria, precio, imagen } = req.body;

    try {
        // envia al modelo el id y los valores nuevos
        // trim quita espacios y number convierte el precio a numero
        await Producto.actualizarProducto(
            id,
            nombre.trim(),
            categoria,
            Number(precio),
            imagen.trim()
        );

        // vuelve al panel para mostrar el listado actualizado
        return res.redirect("/productos");
    } catch (error) {
        // muestra el error de la consulta en la terminal del servidor
        console.error(error);

        // devuelve un 500 si no se pudieron guardar los cambios
        return res.status(500).send("No se pudieron guardar los cambios");
    }
}
// recibe la accion de activar o desactivar un producto
export async function cambiarEstadoProducto(req, res) {
    // toma el id de la direccion y lo convierte a numero
    const id = Number(req.params.id);

    // lee el estado que envio el formulario como texto
    const activo = req.body.activo;

    // devuelve un 400 si el id no es un entero positivo
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send("El ID del producto no es válido");
    }

    // acepta solo cero para desactivar o uno para activar
    if (activo !== "0" && activo !== "1") {
        return res.status(400).send("El estado del producto no es válido");
    }

    // espera a que el modelo guarde el nuevo estado en mysql
    await Producto.cambiarEstado(id, Number(activo));

    // vuelve al panel para mostrar el estado actualizado
    return res.redirect("/productos");
}