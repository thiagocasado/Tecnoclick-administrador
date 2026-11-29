// importa router desde express para definir las rutas de pedidos
import { Router } from "express";

// importa la validacion del carrito y la comprobacion de sesion para ventas
import { validarPedido, validarSesion } from "../middlewares/middlewares.js";

// importa el controlador que guarda compras y el que lista ventas
import { crearPedido, listarVentas } from "../controllers/pedidosController.js";

// crea el router de pedidos
const router = Router();

// cuando llega un post express llama primero a validarPedido
// si validarPedido llama a next express ejecuta crearPedido
router.post("/", validarPedido, crearPedido);

// cuando llega un get express llama primero a validarSesion
// si validarSesion llama a next express ejecuta listarVentas
router.get("/", validarSesion, listarVentas);

// exporta el router para montarlo en index
export default router;