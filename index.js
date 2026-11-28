import db from "./src/api/database/db.js"
import environments from "./src/api/config/environments.js";
import express from "express";
import cors from "cors";
import productosRoutes from "./src/api/routes/productosRoutes.js";
import {mostrarProductos} from "./src/api/controllers/productosController.js";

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

app.use("/images", express.static("images"));

// vincula las rutas relacionadas con productos
// todas las rutas de productRoues van a comenzar con "/api/products"
app.use("/api/productos",productosRoutes);

// =============================================================================
// RUTAS DE LAS VISTAs BACK

// meustra la pag principal
app.get("/productos", mostrarProductos)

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