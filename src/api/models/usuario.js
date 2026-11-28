import db from "../database/db.js";
 
//busca una cuenta por correo para que el controlador pueda verificar el ingreso
async function buscarPorCorreo(correo) {
    const[usuarios] = await db.query(
        "SELECT id, correo, contrasena_hash FROM usuarios where correo = ?",
        [correo]
    );
    return usuarios[0];
}

async function crear(correo, contrasenaHash) {
    await db.query(
        "INSERT INTO usuarios (correo, contrasena_hash) VALUES(?,?)",
        [correo,contrasenaHash]
    )
    
}

export default {buscarPorCorreo, crear};
