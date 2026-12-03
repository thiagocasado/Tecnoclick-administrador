import { Router } from "express";

// importa los middlewares que validan la sesion y el alta de productos
import { validarSesionPanel, validarAltaProducto } from "../middlewares/middlewares.js";

//importa las funciones que muestran y gestionan los prods desde el panel
import {mostrarProductos, guardarProducto, mostrarEditarProducto, guardarCambiosProducto, cambiarEstadoProducto} from "../controllers/productosController.js"


const router = Router();

// rutas de productos
// valida la sesion iniciada y muestra el panel con los productos
router.get("/productos", validarSesionPanel, mostrarProductos)

//muestra el formulario para registrar un nuevo producto
router.get("/productos/nuevo", validarSesionPanel, function(req,res){
    res.render("altaProducto") //renderizacion de pantalla
})

// recibe los datos del formulario, valida la info y guarda el producto
router.post("/productos/nuevo", validarSesionPanel, validarAltaProducto, guardarProducto);

// muestra el formulario para editar el producto indicado por su id
router.get("/productos/:id/editar", validarSesionPanel, mostrarEditarProducto)

// recibe los cambios del formulario, valida los datos yactualiza el producto
router.post("/productos/:id/editar", validarSesionPanel, validarAltaProducto, guardarCambiosProducto)

// cambia el estado del prodcuto indicado
router.post("/productos/:id/estado", validarSesionPanel,cambiarEstadoProducto)


// muestra el formulario para registrar un nuevo usuario
router.get("/usuarios/nuevo", validarSesionPanel, function(req,res){
    res.render("altaUsuario")
})
export default router;