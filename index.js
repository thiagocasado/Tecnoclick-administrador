// imports configuracion
import db from "./src/api/database/db.js";
import environments from "./src/api/config/environments.js";

import express from "express";
import cors from "cors";
import session from "express-session";
//imports de rutas de aplicacion
import{
    productosRoutes,
    usuariosRoutes,
    pedidosRoutes,
    exportRoutes,
    vistasRoutes,
    authRoutes
} from "./src/api/routes/index.js";
//==============================================================================

const app = express();
const PORT = environments.port;
// =============================================================================

// configuracion de EJS como base de cada pagina html desde el servidor
app.set("view engine", "ejs");

// establece donde se encuentran las vistas
app.set("views", "./src/views");

app.use(express.static("./src/public"));

// ==========================
//    MIDDLEWARES Y RUTAS
// ==========================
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
}));
app.use("/images", express.static("images"));


//==========================
//     RUTAS DE LA API
//==========================
// vincula las rutas relacionadas con productos
// todas las rutas de productos comienzan con "/api/products"
app.use("/api/productos",productosRoutes);

// envia al router de usuarios los pedidos que empiezan con /api/usuarios
// el post "/" del router queda disponible como post /api/usuarios.
app.use("/api/usuarios", usuariosRoutes)

// envia las peticiones de api pedidos al router de pedidos
app.use("/api/pedidos", pedidosRoutes);

// envia las peticionees de exportacion al router correspondiente
app.use("/api/export", exportRoutes)

// ==========================
//    RUTAS DE LAS VISTAS
// ==========================
app.use(vistasRoutes)
app.use(authRoutes)
// =============================================================================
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