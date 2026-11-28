import { Router} from "express";
import { validarAltaUsuario} from "../middlewares/middlewares.js";
import { crearUsuario } from "../controllers/usuariosController.js";

const router = Router();

//primero validamos los datos, si el middelware llama a next se crea la cuenta
router.post("/", validarAltaUsuario, crearUsuario);

export default router;