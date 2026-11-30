import { Router} from "express";
import { validarAltaUsuario, validarSesion} from "../middlewares/middlewares.js";
import { crearUsuario } from "../controllers/usuariosController.js";

const router = Router();

// comprueba la sesion antes de validar los datos y crear la cuenta
router.post("/", validarSesion, validarAltaUsuario, crearUsuario);
export default router;



