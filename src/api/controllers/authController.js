// Traemos bcrypt para verificar la contraseña
import bcrypt from "bcrypt";

// Traemos el modelo que busca usuarios en MySQL
import usuario from "../models/usuario.js";

// Exportamos la funcion para que la ruta POST del login pueda usarla
// async nos permite esperar la consulta y la verificacion con await
export async function iniciarSesion(req, res) {
    try {
        // req representa la peticion que llego del navegador
        // req body contiene los datos enviados desde el formulario
        // Si no llega el cuerpo usamos un objeto vacio
        const { correo, contraseña } = req.body || {};

        // Si falta algun campo volvemos a mostrar el formulario con un mensaje
        // return termina la funcion antes de consultar MySQL
        if (!correo || !contraseña) {
            // el 400 indica que faltan datos para iniciar sesion
            return res.status(400).render("login", {
                error: "Completá el correo y la contraseña."
            });
        }

        // Buscamos la cuenta usando el correo escrito en el formulario
        // await espera a que el modelo devuelva la cuenta con su hash
        const cuenta = await usuario.buscarPorCorreo(correo);

        // Si el correo no existe mostramos un error de credenciales
        if (!cuenta) {
            // el 401 indica que no se pudo autenticar al usuario con el correo recibido
            return res.status(401).render("login", {
                error: "Credenciales incorrectas."
            });
        }

        // El primer argumento es la contraseña que escribio la persona
        // El segundo argumento es el hash que trajo el modelo desde MySQL
        // bcrypt devuelve true cuando la contraseña coincide
        const coincide = await bcrypt.compare(contraseña, cuenta.contrasena_hash);

        // Si la contraseña no coincide mostramos el mismo mensaje
        if (!coincide) {
            // el 401 indica que la contrasena recibida no coincide
            return res.status(401).render("login", {
                error: "Credenciales incorrectas."
            });
        }

        // El middleware de sesion ya preparo req session
        // Guardamos el id y el correo para reconocer al usuario en otros pedidos
        req.session.user = {
            id: cuenta.id,
            correo: cuenta.correo
        };

        // Le indicamos al navegador que haga un nuevo GET para abrir el panel
        return res.redirect("/productos");
    } catch (error) {
        // Si una operacion falla mostramos un error del servidor en el login
        // el 500 indica que el servidor no pudo completar el inicio de sesion
        return res.status(500).render("login", {
            error: "No se pudo iniciar sesión."
        });
    }
}