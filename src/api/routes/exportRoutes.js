// importa router para definir als rutas de ex´portacion
import {Router} from "express"
// importa el controlador
import { exportarVentasExcel } from "../controllers/exportController.js"

import {validarSesion} from "../middlewares/middlewares.js"

const router = Router();

// cuando llega un get a /ventas compruba la sesiosn y general el excel
router.get("/ventas", validarSesion, exportarVentasExcel)

export default router;