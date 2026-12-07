
document.addEventListener("DOMContentLoaded", async () => {

    // ==========================================
    // 1. VERIFICAR SESIÓN
    // ==========================================

    const {
        data: { user },
        error: errorAuth
    } = await supabaseClient.auth.getUser();

    if (errorAuth || !user) {
        window.location.href = "index 1.html";
        return;
    }

    // ==========================================
    // 2. VERIFICAR PERFIL
    // ==========================================

    const { data: perfil, error: errorPerfil } =
        await supabaseClient
            .from("usuario")
            .select("id_usuario, nombre, apellido, id_rol")
            .eq("auth_user_id", user.id)
            .single();

    if (errorPerfil || !perfil) {
        alert("No se encontró el perfil del usuario.");
        window.location.href = "index 1.html";
        return;
    }

    // ==========================================
    // 3. VERIFICAR ROL
    // ==========================================

    const { data: rol, error: errorRol } =
        await supabaseClient
            .from("rol")
            .select("nombre_rol")
            .eq("id_rol", perfil.id_rol)
            .single();

    if (errorRol || !rol || rol.nombre_rol !== "Director") {
        alert("No tienes permiso para acceder al panel del Director.");
        await supabaseClient.auth.signOut();
        window.location.href = "index 1.html";
        return;
    }

    // ==========================================
    // 4. MOSTRAR DATOS DEL DIRECTOR
    // ==========================================

    document.getElementById("nombreDirector").textContent =
        `${perfil.nombre} ${perfil.apellido}`;

    document.getElementById("bienvenidaDirector").textContent =
        perfil.nombre;

    document.getElementById("fechaActual").textContent =
        new Date().toLocaleDateString("es-BO", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    // ==========================================
    // 5. CARGAR ESTADÍSTICAS
    // ==========================================

    await cargarEstadisticas();

    async function cargarEstadisticas() {

        const hoy = new Date().toLocaleDateString("en-CA");

        // ESTUDIANTES

        const { count: estudiantes, error: errorEstudiantes } =
            await supabaseClient
                .from("estudiante")
                .select("*", { count: "exact", head: true });

        if (errorEstudiantes) {
            console.error("Error estudiantes:", errorEstudiantes);
        } else {
            document.getElementById("totalEstudiantes").textContent =
                estudiantes ?? 0;
        }

        // PRESENTES

        const { count: presentes, error: errorPresentes } =
            await supabaseClient
                .from("asistencia")
                .select("*", { count: "exact", head: true })
                .eq("fecha", hoy)
                .eq("estado", "Presente");

        if (errorPresentes) {
            console.error("Error presentes:", errorPresentes);
        } else {
            document.getElementById("totalPresentes").textContent =
                presentes ?? 0;
        }

        // AUSENTES

        const { count: ausentes, error: errorAusentes } =
            await supabaseClient
                .from("asistencia")
                .select("*", { count: "exact", head: true })
                .eq("fecha", hoy)
                .eq("estado", "Ausente");

        if (errorAusentes) {
            console.error("Error ausentes:", errorAusentes);
        } else {
            document.getElementById("totalAusentes").textContent =
                ausentes ?? 0;
        }

        // TARDANZAS

        const { count: tardanzas, error: errorTardanzas } =
            await supabaseClient
                .from("asistencia")
                .select("*", { count: "exact", head: true })
                .eq("fecha", hoy)
                .eq("estado", "Tardanza");

        if (errorTardanzas) {
            console.error("Error tardanzas:", errorTardanzas);
        } else {
            document.getElementById("totalTardanzas").textContent =
                tardanzas ?? 0;
        }

        // DOCENTES

        const { count: totalDocentes, error: errorTotalDocentes } =
            await supabaseClient
                .from("docente")
                .select("*", { count: "exact", head: true });

        if (errorTotalDocentes) {
            console.error("Error total docentes:", errorTotalDocentes);
        } else {
            document.getElementById("totalDocentes").textContent =
                totalDocentes ?? 0;
        }

        // DOCENTES ACTIVOS

        const { count: activos, error: errorActivos } =
            await supabaseClient
                .from("docente")
                .select("*", { count: "exact", head: true })
                .eq("estado", "Activo");

        if (errorActivos) {
            console.error("Error docentes activos:", errorActivos);
        } else {
            document.getElementById("docentesActivos").textContent =
                activos ?? 0;
        }

        // DOCENTES INACTIVOS

        const { count: inactivos, error: errorInactivos } =
            await supabaseClient
                .from("docente")
                .select("*", { count: "exact", head: true })
                .eq("estado", "Inactivo");

        if (errorInactivos) {
            console.error("Error docentes inactivos:", errorInactivos);
        } else {
            document.getElementById("docentesInactivos").textContent =
                inactivos ?? 0;
        }

        // ASISTENCIA DE DOCENTES

        const { count: asistencias, error: errorAsistencias } =
            await supabaseClient
                .from("asistencia_docente")
                .select("*", { count: "exact", head: true })
                .eq("fecha", hoy)
                .eq("estado", "Asistencia");

        if (errorAsistencias) {
            console.error("Error asistencias docentes:", errorAsistencias);
        } else {
            document.getElementById("asistenciasDocentes").textContent =
                asistencias ?? 0;
        }

        // FALTAS

        const { count: faltas, error: errorFaltas } =
            await supabaseClient
                .from("asistencia_docente")
                .select("*", { count: "exact", head: true })
                .eq("fecha", hoy)
                .eq("estado", "Falta");

        if (errorFaltas) {
            console.error("Error faltas docentes:", errorFaltas);
        } else {
            document.getElementById("faltasDocentes").textContent =
                faltas ?? 0;
        }

        // LICENCIAS

        const { count: licencias, error: errorLicencias } =
            await supabaseClient
                .from("asistencia_docente")
                .select("*", { count: "exact", head: true })
                .eq("fecha", hoy)
                .eq("estado", "Licencia");

        if (errorLicencias) {
            console.error("Error licencias docentes:", errorLicencias);
        } else {
            document.getElementById("licenciasDocentes").textContent =
                licencias ?? 0;
        }
    }

    // ==========================================
    // 6. NAVEGACIÓN ENTRE VISTAS
    // ==========================================

    const enlacesMenu = document.querySelectorAll(".sidebar nav a");

    const vistaInicio = document.getElementById("inicio");
    const agendaInicio = document.getElementById("agendaInicio");
    const estadisticasEstudiantes = document.getElementById("estadisticas");
    const estadisticasDocentes = document.getElementById("estadisticasDocentes");

    function mostrarVista(vista) {

        vistaInicio.classList.add("vista-oculta");
        agendaInicio.classList.add("vista-oculta");
        estadisticasEstudiantes.classList.add("vista-oculta");
        estadisticasDocentes.classList.add("vista-oculta");

        if (vista === "inicio") {
            vistaInicio.classList.remove("vista-oculta");
            agendaInicio.classList.remove("vista-oculta");
        }

        if (vista === "estadisticas") {
            estadisticasEstudiantes.classList.remove("vista-oculta");
            estadisticasDocentes.classList.remove("vista-oculta");
        }

        enlacesMenu.forEach(enlace => {
            enlace.classList.remove("activo");
        });

        const enlaceActivo = document.querySelector(
            `.sidebar nav a[href="#${vista}"]`
        );

        if (enlaceActivo) {
            enlaceActivo.classList.add("activo");
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    enlacesMenu.forEach(enlace => {

        enlace.addEventListener("click", evento => {

            evento.preventDefault();

            if (enlace.getAttribute("href") === "#inicio") {
                mostrarVista("inicio");
            }

            if (enlace.getAttribute("href") === "#estadisticas") {
                mostrarVista("estadisticas");
            }
        });
    });

    mostrarVista("inicio");

    // ==========================================
    // 7. ELEMENTOS DE LA AGENDA
    // ==========================================

    const btnNuevaActividad =
        document.getElementById("btnNuevaActividad");

    const formularioActividad =
        document.getElementById("formularioActividad");

    const formActividad =
        document.getElementById("formActividad");

    const listaActividades =
        document.getElementById("listaActividades");

    const idActividad =
        document.getElementById("idActividad");

    const tituloActividad =
        document.getElementById("tituloActividad");

    const descripcionActividad =
        document.getElementById("descripcionActividad");

    const fechaActividad =
        document.getElementById("fechaActividad");

    const categoriaActividad =
        document.getElementById("categoriaActividad");

    const tituloFormularioActividad =
        document.getElementById("tituloFormularioActividad");

    const btnCancelarActividad =
        document.getElementById("btnCancelarActividad");

    // ==========================================
    // 8. MOSTRAR FORMULARIO
    // ==========================================

    btnNuevaActividad.addEventListener("click", () => {

        formActividad.reset();
        idActividad.value = "";

        tituloFormularioActividad.textContent =
            "Registrar actividad";

        formularioActividad.classList.remove("vista-oculta");
        tituloActividad.focus();
    });

    // ==========================================
    // 9. CANCELAR FORMULARIO
    // ==========================================

    btnCancelarActividad.addEventListener("click", () => {

        formActividad.reset();
        idActividad.value = "";

        formularioActividad.classList.add("vista-oculta");

        tituloFormularioActividad.textContent =
            "Registrar actividad";
    });

    // ==========================================
    // 10. CONSULTAR ACTIVIDADES
    // ==========================================

    await cargarActividades();

    async function cargarActividades() {

        listaActividades.replaceChildren();

        const mensajeCarga = document.createElement("p");
        mensajeCarga.textContent = "Cargando actividades...";
        listaActividades.appendChild(mensajeCarga);

        const { data: actividades, error } =
            await supabaseClient
                .from("actividad_escolar")
                .select("*")
                .order("fecha", { ascending: true });

        if (error) {
            console.error("Error al consultar actividades:", error);

            listaActividades.replaceChildren();

            const mensajeError = document.createElement("p");
            mensajeError.textContent =
                "No se pudieron cargar las actividades. Revisa los permisos de Supabase.";

            listaActividades.appendChild(mensajeError);
            return;
        }

        listaActividades.replaceChildren();

        if (!actividades || actividades.length === 0) {

            const mensajeVacio = document.createElement("p");
            mensajeVacio.textContent =
                "Todavía no hay actividades registradas.";

            listaActividades.appendChild(mensajeVacio);
            return;
        }

        actividades.forEach(actividad => {

            const tarjeta = document.createElement("article");
            tarjeta.className = "actividad-card";

            const titulo = document.createElement("h3");
            titulo.textContent = actividad.titulo;

            const fecha = document.createElement("p");
            fecha.className = "fecha-actividad";

            const fechaLocal = new Date(
                actividad.fecha + "T12:00:00"
            );

            fecha.textContent = fechaLocal.toLocaleDateString(
                "es-BO",
                {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );

            const categoria = document.createElement("span");
            categoria.className = "categoria-actividad";

            const nombresCategorias = {
                Civica: "Cívica",
                Institucional: "Institucional",
                Academica: "Académica",
                Cultural: "Cultural"
            };

            categoria.textContent =
                nombresCategorias[actividad.categoria] ||
                actividad.categoria;

            const descripcion = document.createElement("p");
            descripcion.className = "descripcion-actividad";
            descripcion.textContent =
                actividad.descripcion || "Sin descripción.";

            const acciones = document.createElement("div");
            acciones.className = "acciones-actividad";

            const btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.textContent = "Editar";

            btnEditar.addEventListener("click", () => {
                editarActividad(actividad);
            });

            const btnEliminar = document.createElement("button");
            btnEliminar.type = "button";
            btnEliminar.textContent = "Eliminar";

            btnEliminar.addEventListener("click", () => {
                eliminarActividad(actividad.id_actividad);
            });

            acciones.appendChild(btnEditar);
            acciones.appendChild(btnEliminar);

            tarjeta.appendChild(titulo);
            tarjeta.appendChild(fecha);
            tarjeta.appendChild(categoria);
            tarjeta.appendChild(descripcion);
            tarjeta.appendChild(acciones);

            listaActividades.appendChild(tarjeta);
        });
    }

    // ==========================================
    // 11. EDITAR ACTIVIDAD
    // ==========================================

    function editarActividad(actividad) {

        idActividad.value = actividad.id_actividad;
        tituloActividad.value = actividad.titulo;
        descripcionActividad.value = actividad.descripcion || "";
        fechaActividad.value = actividad.fecha;
        categoriaActividad.value = actividad.categoria;

        tituloFormularioActividad.textContent =
            "Editar actividad";

        formularioActividad.classList.remove("vista-oculta");

        tituloActividad.focus();

        window.scrollTo({
            top: formularioActividad.getBoundingClientRect().top +
                window.scrollY - 30,
            behavior: "smooth"
        });
    }

    // ==========================================
    // 12. GUARDAR O ACTUALIZAR ACTIVIDAD
    // ==========================================

    formActividad.addEventListener("submit", async evento => {

        evento.preventDefault();

        const datosActividad = {
            titulo: tituloActividad.value.trim(),
            descripcion: descripcionActividad.value.trim(),
            fecha: fechaActividad.value,
            categoria: categoriaActividad.value
        };

        if (!datosActividad.titulo || !datosActividad.fecha ||
            !datosActividad.categoria) {
            alert("Completa los campos obligatorios.");
            return;
        }

        const btnGuardar =
            document.getElementById("btnGuardarActividad");

        btnGuardar.disabled = true;
        btnGuardar.textContent = "Guardando...";

        let errorOperacion = null;

        if (idActividad.value) {

            const { error } = await supabaseClient
                .from("actividad_escolar")
                .update(datosActividad)
                .eq("id_actividad", Number(idActividad.value));

            errorOperacion = error;

        } else {

            const { error } = await supabaseClient
                .from("actividad_escolar")
                .insert([datosActividad]);

            errorOperacion = error;
        }

        btnGuardar.disabled = false;
        btnGuardar.textContent = "Guardar actividad";

        if (errorOperacion) {
            console.error("Error al guardar actividad:", errorOperacion);
            alert("No se pudo guardar la actividad. Revisa los permisos de Supabase.");
            return;
        }

        alert(
            idActividad.value
                ? "Actividad actualizada correctamente."
                : "Actividad registrada correctamente."
        );

        formActividad.reset();
        idActividad.value = "";

        formularioActividad.classList.add("vista-oculta");

        tituloFormularioActividad.textContent =
            "Registrar actividad";

        await cargarActividades();
    });

    // ==========================================
    // 13. ELIMINAR ACTIVIDAD
    // ==========================================

    async function eliminarActividad(id) {

        const confirmar = confirm(
            "¿Estás seguro de que deseas eliminar esta actividad?"
        );

        if (!confirmar) return;

        const { error } = await supabaseClient
            .from("actividad_escolar")
            .delete()
            .eq("id_actividad", id);

        if (error) {
            console.error("Error al eliminar actividad:", error);
            alert("No se pudo eliminar la actividad.");
            return;
        }

        alert("Actividad eliminada correctamente.");

        await cargarActividades();
    }

    // ==========================================
    // 14. CERRAR SESIÓN
    // ==========================================

    document.getElementById("cerrarSesion")
        .addEventListener("click", async () => {

            const confirmar = confirm("¿Deseas cerrar sesión?");

            if (!confirmar) return;

            const { error } =
                await supabaseClient.auth.signOut();

            if (error) {
                alert("No se pudo cerrar sesión.");
                console.error(error);
                return;
            }

            window.location.href = "index 1.html";
        });

});
