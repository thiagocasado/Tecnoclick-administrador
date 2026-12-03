import { Router } from "express";

//importa la cuncion que comprueba los datos e incia sesion
import { iniciarSesion } from "../controllers/authController.js";

const router = Router();

//muestra el form de inicio sesion
router.get("/login", function(req,res){
    res.render("login")
})

//recibe los datos del formulario e inicia sesion
router.post("/login", iniciarSesion);

//cierra la sesion actual
router.post("/login/destroy", function(req,res){
    // elimina la sesion
    req.session.destroy(function(error){
        if(error){
            return res.status(500).send("no se puede cerrar la sesion")
        }
        // vuelve al login
        return res.redirect("/login")
    })
})

export default router;