
document.addEventListener("DOMContentLoaded", () => {

    const enlaces = document.querySelectorAll(".sidebar nav a");

    const contenido = document.querySelector(".contenido");

    function mostrarPantalla(destino) {

        // Ocultar todas las secciones principales
        const secciones = contenido.querySelectorAll(":scope > section");

        secciones.forEach(seccion => {
            seccion.hidden = true;
        });

        // Mostrar la pantalla seleccionada
        if (destino === "inicio") {

            document.querySelector(".area-docente").hidden = false;
            document.querySelector(".resumen").hidden = false;

        } else {

            const seccion = document.getElementById(destino);

            if (seccion) {
                seccion.hidden = false;
            } else {
                console.error("No se encontró la sección:", destino);
            }
        }

        // Actualizar el menú lateral
        enlaces.forEach(enlace => {

            enlace.classList.toggle(
                "activo",
                enlace.getAttribute("href") === "#" + destino
            );

        });
    }

    // Navegación
    enlaces.forEach(enlace => {

        enlace.addEventListener("click", evento => {

            evento.preventDefault();

            const destino = enlace.getAttribute("href").substring(1);

            mostrarPantalla(destino);

        });

    });

    // Pantalla inicial
    mostrarPantalla("inicio");

});
