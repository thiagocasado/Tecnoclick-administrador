//revisa que el alta reciba un correo y una constraseña
export function validarAltaUsuario(req,res,next) {
    const datos = req.body || {};

    if (!datos.correo || !datos.contraseña) {
        //el 400 dice que flatan datos en la peticion
        return res.status(400).json({mensaje: "completa el correo y la contraseña"})
    }
    // Si falta algun dato, el return anterior envia el error 400 y termina el middleware
    // Si llegamos hasta aca ambos campos estan presentes
    //si llegaron ambos campos express continua con la siguiente funcion
    next()
}
export function requireLogin(req,res,next) {
    // si la sesion no tiene un usuario volvemos al formulario
    if (!req.session.user) {
        return res.redirect("/login");
    }
    // Si hay un usuario Express sigue con mostrarProductos
    next();
    
}