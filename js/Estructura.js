
// ======================================
// COLEGIO BOLIVIANO DEL SUR
// ======================================

document.addEventListener("DOMContentLoaded", () => {

    const formulario = document.getElementById("formularioLogin");
    const campoCorreo = document.getElementById("correo");
    const campoPassword = document.getElementById("password");

    if (!formulario) {
        console.error("No se encontró el formulario de inicio de sesión.");
        return;
    }

    formulario.addEventListener("submit", async (e) => {
        e.preventDefault();

        const correo = campoCorreo.value.trim();
        const password = campoPassword.value;

        try {
            mostrarMensaje("Verificando tus datos...", "info");

            // 1. Iniciar sesión
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email: correo,
                    password: password
                });

            if (error) throw error;

            // 2. Buscar el perfil del usuario
            const { data: perfil, error: errorPerfil } =
                await supabaseClient
                    .from("usuario")
                    .select("id_usuario, nombre, apellido, correo, id_rol, activo")
                    .eq("auth_user_id", data.user.id)
                    .single();

            if (errorPerfil) throw errorPerfil;

            // 3. Verificar si la cuenta está activa
            if (perfil.activo !== true) {

                await supabaseClient.auth.signOut();

                mostrarMensaje(
                    "Tu cuenta está desactivada. Comunícate con Secretaría.",
                    "error"
                );

                return;
            }

            // 4. Consultar el nombre del rol
            const { data: datosRol, error: errorRol } =
                await supabaseClient
                    .from("rol")
                    .select("nombre_rol")
                    .eq("id_rol", perfil.id_rol)
                    .single();

            if (errorRol) throw errorRol;

            // 5. Determinar el panel correspondiente
            const destinos = {
                "Director": "director.html",
                "Secretaria": "secretaria.html",
                "Profesor": "docente.html"
            };

            const destino = destinos[datosRol.nombre_rol];

            if (!destino) {
                throw new Error("Este rol no tiene un panel asignado.");
            }

            // 6. Mostrar bienvenida y redirigir
            mostrarMensaje(
                `¡Bienvenido/a ${perfil.nombre}!`,
                "success"
            );

            window.location.href = destino;

        } catch (error) {

            console.error("Error al iniciar sesión:", error);

            mostrarMensaje(
                error.message || "No se pudo iniciar sesión.",
                "error"
            );

            // Cerrar sesión si el acceso no pudo completarse
            await supabaseClient.auth.signOut();
        }
    });

    // ======================================
    // MOSTRAR MENSAJES
    // ======================================

    function mostrarMensaje(mensaje, tipo) {

        let elemento = document.getElementById("mensajeLogin");

        if (!elemento) {
            elemento = document.createElement("p");
            elemento.id = "mensajeLogin";
            formulario.appendChild(elemento);
        }

        elemento.textContent = mensaje;
        elemento.className = `mensaje-login ${tipo}`;
    }

});
