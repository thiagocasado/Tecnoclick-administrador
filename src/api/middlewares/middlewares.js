//revisa que el alta reciba un correo y una constraseña
export function validarAltaUsuario(req,res,next) {
    const datos = req.body || {};

    if (!datos.correo || !datos.contraseña) {
        //el 400 dice que flatan datos en la peticion
        // el 400 indica que falta el correo o la contrasena
        return res.status(400).json({mensaje: "completa el correo y la contraseña"})
    }
    // Si falta algun dato, el return anterior envia el error 400 y termina el middleware
    // Si llegamos hasta aca ambos campos estan presentes
    //si llegaron ambos campos express continua con la siguiente funcion
    next()
}
export function validarSesionPanel(req,res,next) {
    // si la sesion no tiene un usuario volvemos al formulario
    if (!req.session.user) {
        return res.redirect("/login");
    }
    // Si hay un usuario Express sigue con mostrarProductos
    next();
    
}

// revisa los datos del pedido antes de ejecutar el controlador 
//comprueba el nombre y que haya productos con IDs y cantidades validos
// Si encuentra un dato incorrecto, devuelve 400 y termina Si todo esta bien
// llama a next() para continuar al controlador
export function  validarPedido(req,res,next) {
    // toma el nombre y la lista de productos que envio el cliente
    // si falta el cuerpo usa un objeto vacio
    const {cliente,productos} = req.body || {}
    
    // primero comprueba que el nombre sea texto para poder usar trim
    // trim quita los espacios de los extremos
    // el nombre debe tener entre uno y cien caracteres
    if (typeof cliente != "string" || cliente.trim().length === 0 || cliente.trim().length > 100){
        // el 400 indica que el nombre del cliente falta o supera el largo permitido
        return res.status(400).json ({mensaje: "Ingresa un nombre de hasta 100 caracteres"});
    } 
    
    // comprueba que productos sea una lista antes de revisar su largo
    // una lista vacia tambien es invalida porque no hay nada para comprar
    if (!Array.isArray(productos) || productos.length === 0){
        // el 400 indica que el pedido debe traer una lista con al menos un producto
        return res.status(400).json({mensaje:"El pedido debe incluir al menos un producto"})
    };

    // guarda los ids de los productos que ya pasaron la validacion
    const idsVistos = [];

    // en cada vuelta producto contiene una entrada del carrito
    for (let producto of productos){
        // primero comprueba que la entrada tenga un valor
        // despues revisa que el id y la cantidad sean enteros mayores que cero
        if(!Number.isInteger(producto?.id) || producto.id<1 ||
            !Number.isInteger(producto.cantidad) || producto.cantidad < 1){
                // el 400 indica que el id y la cantidad deben ser enteros positivos
                return res.status(400).json({mensaje: "El id y la cantidad deben ser enteros positivos"}); 
            }
                       
        // si el id ya esta guardado el producto vino repetido
        // dos unidades del mismo producto deben venir en una entrada con cantidad dos
        if(idsVistos.includes(producto.id)){
            // el 400 indica que el mismo producto aparece mas de una vez
            return res.status(400).json({mensaje: "cada producto debe aparecer una sola vez"});

        }
        // guarda el id para poder compararlo con los de las siguientes vueltas
        idsVistos.push(producto.id);
    }
    next()
}

//comprueba que el administrador haya inciado sesion
export function validarSesion(req, res, next) {
    //si falta el usuario en la sesion devuelve un error en json
    if (!req.session.user) {
        // el 401 indica que el usuario debe iniciar sesion para consultar las ventas
        // el 401 indica que hace falta iniciar sesion para consultar las ventas
        return res.status(401).json({mensaje: "inicia sesion para consultar las ventas"});
    }
    // si hay un usuario express sigue al controlador
    next();
}

// revisa los datos del formulario antes de guardar el producto
export function validarAltaProducto(req, res, next) {
    // lee los campos usando los nombres del formulario
    const { nombre, categoria, precio, imagen } = req.body || {};

    // comprueba que el nombre tenga texto y entre en la columna de mysql
    if (typeof nombre !== "string" || nombre.trim().length === 0 ||
        nombre.trim().length > 50) {
        // el 400 indica que el nombre del producto falta o supera el largo permitido
        return res.status(400).json({ mensaje: "Ingresá un nombre de hasta 50 caracteres" });
    }

    // acepta las dos categorias que mostramos en el formulario
    if (categoria !== "Teclados" && categoria !== "Mouse") {
        // el 400 indica que la categoria enviada no es una de las permitidas
        return res.status(400).json({ mensaje: "Elegí Teclados o Mouse" });
    }

    // convierte el texto del precio para poder compararlo como numero
    const precioNumerico = Number(precio);

    // el precio debe ser positivo y entrar en la columna de mysql
    if (typeof precio !== "string" || !(precioNumerico > 0) ||
        precioNumerico > 500000.00) {
        // el 400 indica que el precio enviado no es valido
        return res.status(400).json({ mensaje: "Ingresá un precio válido" });
    }

    // comprueba que se haya escrito un nombre de archivo
    if (typeof imagen !== "string" || imagen.trim().length === 0) {
        // el 400 indica que falta el nombre de la imagen
        return res.status(400).json({ mensaje: "Ingresá el nombre de la imagen" });
    }

    // si todos los datos pasaron express puede seguir al controlador
    next();
}