// pide los datos del producto y los muestra dentro del formulario
async function cargarProducto(id) {
    try {
        // agrega el id a la direccion de la consulta
        const respuesta = await fetch("/api/productos/" + id);

        // convierte el json de la respuesta en un objeto de javascript
        const producto = await respuesta.json();

        // si el servidor devuelve un error muestra el mensaje y termina
        if (!respuesta.ok) {
            alert(producto.mensaje);
            return;
        }

        // busca cada campo por su id y le asigna el valor guardado
        document.getElementById("nombre").value = producto.nombre;
        document.getElementById("categoria").value = producto.categoria;
        document.getElementById("precio").value = producto.precio;
        document.getElementById("imagen").value = producto.imagen;
    } catch (error) {
        // registra el error si falla la conexion o la lectura de la respuesta
        console.error(error);
        alert("No se pudo cargar el producto");
    }
}