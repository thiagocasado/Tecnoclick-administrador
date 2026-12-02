import db from "./src/api/database/db.js"
import environments from "./src/api/config/environments.js";
import express from "express";
import cors from "cors";
import productosRoutes from "./src/api/routes/productosRoutes.js";
import  usuariosRoutes  from "./src/api/routes/usuariosRoutes.js";
// importa el router que recibe los pedidos del carrito
import pedidosRoutes from "./src/api/routes/pedidosRoutes.js";
import session from "express-session";
import {iniciarSesion} from "./src/api/controllers/authController.js";
// importa la comprobacion de sesion y la validacion del formulario
import { validarSesionPanel, validarAltaProducto } from "./src/api/middlewares/middlewares.js";
// importa las funciones del panel y de los formularios de productos
import { mostrarProductos, guardarProducto, mostrarEditarProducto, guardarCambiosProducto, cambiarEstadoProducto} from "./src/api/controllers/productosController.js";
import exportRoutes from "./src/api/routes/exportRoutes.js"
//==============================================================================

const app = express();
const PORT = environments.port;
// =============================================================================

// configuracion de EJS como base de cada pagina html desde el servidor
app.set("view engine", "ejs");

//setea donde se encuentran las vistas
app.set("views", "./src/views")

app.use(express.static("./src/public"));

// =============================================================================
// MIDDLEWArES Y RUTAS

// habilita peticiones a la API
app.use(cors());

//middleware que permite recibir y procesar datos en formato JSON
app.use(express.json()); 
//lee los datos enviados por formularios html y los deja en req.body
app.use(express.urlencoded({extended: false}));

// Prepara req.session para que las rutas puedan guardar y leer la sesion
app.use(session({
       // Firma el identificador de sesion que viaja en la cookie
    secret: environments.session_key,
    // Guarda la sesion si hubo cambios
    resave: false,
    // Espera a que guardemos algun dato antes de guardar una sesion nueva
    saveUninitialized: false
}))
app.use("/images", express.static("images"));

// vincula las rutas relacionadas con productos
// todas las rutas de productRoues van a comenzar con "/api/products"
app.use("/api/productos",productosRoutes);

// envia al router de usuarios los pedidos que empiezan con /api/usuarios
// el post "/" del router queda disponible como post /api/usuarios.
app.use("/api/usuarios", usuariosRoutes)

// envia las peticiones de api pedidos al router de pedidos
app.use("/api/pedidos", pedidosRoutes);

// envia las peticionees de exportacion al router correspondiente
app.use("/api/export", exportRoutes)

// =============================================================================
// RUTAS DE LAS VISTAs BACK

// Primero revisamos la sesion y despues mostramos el panel
app.get("/productos", validarSesionPanel, mostrarProductos);
// registra la ruta que abre el formulario para agregar un producto
// requireLogin comprueba la sesion antes de mostrar la pantalla
app.get("/productos/nuevo", validarSesionPanel, function (req, res) {
    // express lee altaProducto ejs y envia el html al navegador
    res.render("altaProducto");
});

// abre el formulario solo si hay una sesion iniciada
app.get("/usuarios/nuevo", validarSesionPanel, function (req, res) {
    res.render("altaUsuario");
});


// cuando llega el formulario express revisa primero la sesion
// despues valida los datos y llama al controlador que guarda el producto
app.post("/productos/nuevo", validarSesionPanel, validarAltaProducto, guardarProducto);

// abre la pantalla de edicion del producto indicado en la direccion
// express comprueba la sesion antes de llamar al controlador
app.get("/productos/:id/editar", validarSesionPanel, mostrarEditarProducto);
 
// recibe los cambios del formulario y comprueba primero la sesion
// despues reutiliza la validacion del alta y llama al controlador de guardado
app.post("/productos/:id/editar", validarSesionPanel, validarAltaProducto, guardarCambiosProducto);
// muestra la pagina de login
// Muestra el formulario de ingreso

// recibe el cambio de estado para el producto indicado en la direccion
// express comprueba la sesion antes de llamar a cambiarEstadoProducto
app.post("/productos/:id/estado", validarSesionPanel, cambiarEstadoProducto);

app.get("/login", function (req, res) {
    res.render("login");
})

// Cuando llega el formulario Express llama al controlador del login
app.post("/login", iniciarSesion);

// Recibe el pedido para cerrar la sesion
app.post("/login/destroy", function(req,res){
    // Elimina la sesion actual y avisa cuando termina
    req.session.destroy(function (error){
        if (error) {
            // el 500 indica que fallo el cierre de sesion en el servidor
            return res.status(500).send("no se puede cerrar la sesion")
        }

        // Si se elimino la sesion volvemos al formulario
        return res.redirect("/login");
    })
})
// =================================================================================
// prueba del servidor
app.get("/api/prueba", function(req,res){
    res.json({
        mensaje: "Backend de Technoclick funcionando"
    })
});


//=============================================================
// conexion y arranque del sv
try {
    const conexion = await db.getConnection();
    console.log("Conexion con la bdd exitosa");
    conexion.release(); //la libera y la deja en segundo plano
    app.listen(PORT, function(){
        console.log(`servidor iniciado en http://localhost:${PORT}`)
    });

}catch (error){
    console.log("error al conectaro con la bdd", error)
}