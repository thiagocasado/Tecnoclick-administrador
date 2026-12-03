// importa los routers de la API
import productosRoutes from "./productosRoutes.js";
import usuariosRoutes from "./usuariosRoutes.js";
import pedidosRoutes from "./pedidosRoutes.js";
import exportRoutes from "./exportRoutes.js";
// importa los routers de las vistas y autenticacion
import vistasRoutes from "./vistasRoutes.js"
import authRoutes from "./authRoutes.js"

export {
    productosRoutes,
    usuariosRoutes,
    pedidosRoutes,
    exportRoutes,
    vistasRoutes,
    authRoutes
}