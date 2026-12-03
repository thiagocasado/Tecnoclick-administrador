import bcrypt from "bcrypt";
import usuario from "../models/usuario.js";



export async function crearUsuario(req, res) {
    try {
        // req representa la peticion En req.body vienen los datos del alta
        // Las llaves extraen las propiedades correo y contraseña en dos variables
        const {correo, contraseña} = req.body;

        // bcrypt genera el hash de la contraseña El 10 es el factor de costo
        // que controla cuanto trabajo lleva generarlo
        const contrasenaHash = await bcrypt.hash(contraseña, 10)

        // Le pasamos al modelo el correo y el hash
        // El modelo ejecuta el INSERT y await espera a que MySQL termine
        await usuario.crear(correo, contrasenaHash)
        
        
        /* CAMBIO TODO ESTO
        // res representa la respuesta, El 201 indica que se creo la cuenta
        // y json() envia el mensaje en formato JSON
        // el 201 indica que el usuario se creo correctamente
        res.status(201).json({mensaje: "usuario creado"})*/
        
        // POR ESTO
        res.redirect("/productos")
    }catch(error){
        // Si falla la generacion del hash o el guardado, la ejecución llega aca
        // El 500 indica que hubo un error en el servidor
        // el 500 indica que el servidor no pudo guardar el usuario
        res.status(500).json({mensaje: "no se puede crear el usuario"})
    }
    
}