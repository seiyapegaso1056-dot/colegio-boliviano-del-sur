
document.addEventListener("DOMContentLoaded", async () => {

    // ==========================================
    // 1. ELEMENTOS PRINCIPALES
    // ==========================================

    const mensaje = document.getElementById("mensajeRegistro");
    const contenedor = document.getElementById("contenedorEstudiantes");
    const btnConsultar = document.getElementById("btnConsultar");
    const btnGuardar = document.getElementById("btnGuardar");
    const selectorHorario = document.getElementById("horarioSeleccionado");
    const fechaInput = document.getElementById("fechaAsistencia");

    const buscarEstudiante = document.getElementById("buscarEstudiante");
    const filtrarEstado = document.getElementById("filtrarEstado");

    const tablaAgenda = document.getElementById("tablaAgendaSemanal");

    let docenteId = null;
    let horariosProfesor = [];

    const iconosMaterias = {
        matematicas: "∑",
        naturales: "⚛",
        lenguaje: "📚",
        sociales: "🌎",
        tecnologia: "⌘",
        musica: "🎵",
        artes: "🎨",
        educacion: "⚽",
        quimica: "🧪",
        fisica: "🔬",
        religion: "🕊️",
        ingles: "🌐"
    };

    const ordenCursos = [3, 8, 7, 4, 6, 5];

    const CURSOS_SEGUNDO = [8];

    const nombresGrados = {
        1: "2do de secundaria",
        2: "1ro de secundaria",
        3: "3ro de secundaria",
        4: "5to de secundaria",
        5: "4to de secundaria",
        6: "6to de secundaria"
    };

    const ordenDias = {
        lunes: 1,
        martes: 2,
        miercoles: 3,
        jueves: 4,
        viernes: 5,
        sabado: 6,
        domingo: 7
    };

    // ==========================================
// 2. NAVEGACIÓN DEL PANEL
// ==========================================

const enlaces = document.querySelectorAll(".sidebar nav a");

const secciones = document.querySelectorAll(".contenido > section");

function mostrarSeccion(id) {

    secciones.forEach(seccion => {
        const activa = seccion.id === id;

        seccion.hidden = !activa;
        seccion.style.display = activa ? "block" : "none";
    });

    enlaces.forEach(enlace => {
        const destino = enlace.getAttribute("href");

        enlace.classList.toggle(
            "activo",
            destino === `#${id}`
        );
    });
}

enlaces.forEach(enlace => {

    enlace.addEventListener("click", evento => {

        evento.preventDefault();

        const destino = enlace.getAttribute("href");

        if (!destino || !destino.startsWith("#")) return;

        const id = destino.substring(1);

        if (!document.getElementById(id)) {
            console.error("No existe esta sección en el HTML:", id);
            return;
        }

        mostrarSeccion(id);

        history.replaceState(null, "", `#${id}`);
    });
});

mostrarSeccion("inicio");

    // ==========================================
    // 3. FUNCIONES AUXILIARES
    // ==========================================

    function obtenerFechaLocal() {

        const fecha = new Date();

        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const dia = String(fecha.getDate()).padStart(2, "0");

        return `${anio}-${mes}-${dia}`;
    }

    function normalizar(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    }

    function escaparHTML(valor) {

        return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[caracter]);
    }

    function mostrarMensaje(texto, tipo) {

        mensaje.textContent = texto;
        mensaje.className = `mensaje ${tipo}`;
    }

    function actualizarResumenAsistencia() {
    const filas = contenedor.querySelectorAll("tbody tr.fila-estudiante");
    let presentes = 0, ausentes = 0, licencias = 0;

    filas.forEach(fila => {
        const estado = fila.querySelector(".estado-select").value;

        if (estado === "Presente") presentes++;
        if (estado === "Ausente") ausentes++;
        if (estado === "Licencia") licencias++;
    });

    document.getElementById("contadorPresentes").textContent = presentes;
    document.getElementById("contadorAusentes").textContent = ausentes;
    document.getElementById("contadorLicencias").textContent = licencias;
}

function aplicarFiltrosAsistencia() {
    const busqueda = normalizar(buscarEstudiante.value.trim());
    const estadoFiltro = filtrarEstado.value;

    const filas = contenedor.querySelectorAll("tbody tr.fila-estudiante");

    filas.forEach(fila => {
        const nombre = normalizar(fila.dataset.nombre);
        const estado = fila.querySelector(".estado-select").value;

        const coincideNombre = nombre.includes(busqueda);
        const coincideEstado =
            estadoFiltro === "Todos" || estado === estadoFiltro;

        fila.hidden = !(coincideNombre && coincideEstado);
    });
}

    function obtenerNombreGrado(idGrado) {

        return nombresGrados[Number(idGrado)] ||
            `Grado ${idGrado}`;
    }

    // ==========================================
    // 4. FECHA INICIAL
    // ==========================================

    fechaInput.value = obtenerFechaLocal();

    // ==========================================
    // 5. VERIFICAR SESIÓN
    // ==========================================

    const { data: { user }, error: errorAuth } =
        await supabaseClient.auth.getUser();

    if (errorAuth || !user) {

        window.location.href = "index 1.html";
        return;
    }

    // ==========================================
    // 6. BUSCAR PERFIL DEL PROFESOR
    // ==========================================

    const { data: perfil, error: errorPerfil } =
        await supabaseClient
            .from("usuario")
            .select(`
                id_usuario,
                nombre,
                apellido,
                id_rol,
                id_docente,
                activo
            `)
            .eq("auth_user_id", user.id)
            .single();

    if (errorPerfil || !perfil) {

        alert("No se encontró el perfil del profesor.");

        await supabaseClient.auth.signOut();

        window.location.href = "index 1.html";
        return;
    }

    if (perfil.activo !== true) {

        alert("Tu cuenta está desactivada. Comunícate con Secretaría.");

        await supabaseClient.auth.signOut();

        window.location.href = "index 1.html";
        return;
    }

    // ==========================================
    // 7. VERIFICAR ROL
    // ==========================================

    const { data: rol, error: errorRol } =
        await supabaseClient
            .from("rol")
            .select("nombre_rol")
            .eq("id_rol", perfil.id_rol)
            .single();

    if (errorRol || !rol || rol.nombre_rol !== "Profesor") {

        alert("No tienes permiso para entrar al panel del Profesor.");

        await supabaseClient.auth.signOut();

        window.location.href = "index 1.html";
        return;
    }

    if (!perfil.id_docente) {

        alert("Tu cuenta todavía no está vinculada con un docente.");

        window.location.href = "index 1.html";
        return;
    }

    docenteId = perfil.id_docente;

    // ==========================================
    // 8. MOSTRAR INFORMACIÓN DEL PROFESOR
    // ==========================================

    const nombreCompleto = `${perfil.nombre} ${perfil.apellido}`;

    document.getElementById("nombreProfesor").textContent =
        nombreCompleto;

    document.getElementById("bienvenidaProfesor").textContent =
        perfil.nombre;

    document.getElementById("avatarProfesor").textContent =
        perfil.nombre.charAt(0).toUpperCase();

    document.getElementById("fechaActual").textContent =
        new Date().toLocaleDateString("es-BO", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    // ==========================================
    // 9. IDENTIFICAR ÁREA ACADÉMICA
    // ==========================================

    function identificarArea(nombreMateria) {

        const nombre = normalizar(nombreMateria);

        // Educación física primero para evitar confusiones
        
        if (
            nombre.includes("educacion fisica") ||
            nombre.includes("educacion deportiva") ||
            nombre.includes("deporte")
        ) {
            return "educacion";
        }

        if (nombre.includes("quimica")) {
            return "quimica";
        }

        if (nombre.includes("fisica")) {
            return "fisica";
        }

        if (nombre.includes("musica") || nombre.includes("musical")) {
            return "musica";
        }

        if (
            nombre.includes("arte") ||
            nombre.includes("artistica") ||
            nombre.includes("plasticas")
        ) {
            return "artes";
        }

        if (
            nombre.includes("religion") ||
            nombre.includes("religiosa")
        ) {
            return "religion";
        }

        if (
            nombre.includes("ingles") ||
            nombre.includes("english")
        ) {
            return "ingles";
        }

        if (nombre.includes("matematica")) {
            return "matematicas";
        }

        if (
            nombre.includes("natural") ||
            nombre.includes("biologia")
        ) {
            return "naturales";
        }

        if (
            nombre.includes("lenguaje") ||
            nombre.includes("literatura")
        ) {
            return "lenguaje";
        }

        if (
            nombre.includes("social") ||
            nombre.includes("historia") ||
            nombre.includes("geografia")
        ) {
            return "sociales";
        }

        if (
            nombre.includes("tecnologia") ||
            nombre.includes("informatica")
        ) {
            return "tecnologia";
        }

        return "matematicas";
    }

    function aplicarEstiloMateria(nombreMateria) {
        const area = identificarArea(nombreMateria);

        document.body.classList.remove(
            "area-matematicas",
            "area-naturales",
            "area-lenguaje",
            "area-sociales",
            "area-tecnologia",
            "area-musica",
            "area-artes",
            "area-educacion",
            "area-quimica",
            "area-fisica",
            "area-religion",
            "area-ingles"
        );

        document.body.classList.add(`area-${area}`);
        document.getElementById("nombreMateria").textContent = nombreMateria;
        document.getElementById("materiaSidebar").textContent = nombreMateria;
        document.getElementById("etiquetaMateria").textContent = nombreMateria.toUpperCase();
        document.getElementById("iconoMateria").textContent = iconosMaterias[area] || "📘";
        document.getElementById("descripcionMateria").textContent = `Área académica asignada a ${nombreCompleto}.`
    }

    // ==========================================
    // 10. CARGAR HORARIOS, MATERIAS Y CURSOS
    // ==========================================

    await cargarHorarios();

    async function cargarHorarios() {

        const { data: horarios, error } =
            await supabaseClient
                .from("horario")
                .select(`
                    id_horario,
                    dia_semana,
                    hora_inicio,
                    hora_fin,
                    id_materia,
                    id_aula,
                    id_curso
                `)
                .eq("id_docente", docenteId);

        if (error) {

            console.error("Error al cargar horarios:", error);

            selectorHorario.innerHTML =
                '<option value="">No se pudieron cargar los horarios</option>';

            tablaAgenda.innerHTML = `
                <tr>
                    <td colspan="5">
                        No se pudo cargar la agenda. Revisa los permisos.
                    </td>
                </tr>
            `;

            document.getElementById("totalHorarios").textContent = "--";

            return;
        }

        horariosProfesor = horarios || [];

        document.getElementById("totalHorarios").textContent =
            horariosProfesor.length;

        selectorHorario.innerHTML =
            '<option value="">Selecciona un horario</option>';

        if (horariosProfesor.length === 0) {

            tablaAgenda.innerHTML = `
                <tr>
                    <td colspan="5">
                        Todavía no tienes horarios asignados.
                    </td>
                </tr>
            `;

            document.getElementById("nombreMateria").textContent =
                "Sin materia asignada";

            document.getElementById("descripcionMateria").textContent =
                "Cuando Secretaría te asigne una materia, aparecerá aquí.";

            document.getElementById("materiaSidebar").textContent =
                "Sin materia asignada";

            document.getElementById("etiquetaMateria").textContent =
                "PROFESOR";

            return;
        }

        // CONSULTAR MATERIAS

        const idsMaterias = [
            ...new Set(
                horariosProfesor
                    .map(h => h.id_materia)
                    .filter(id => id !== null)
            )
        ];

        let materias = [];

        if (idsMaterias.length > 0) {

            const resultadoMaterias = await supabaseClient
                .from("materia")
                .select("id_materia, nombre")
                .in("id_materia", idsMaterias);

            if (resultadoMaterias.error) {

                console.error(
                    "Error al consultar materias:",
                    resultadoMaterias.error
                );

            } else {

                materias = resultadoMaterias.data || [];
            }
        }

        const mapaMaterias = {};

        materias.forEach(materia => {

            mapaMaterias[materia.id_materia] = materia.nombre;

        });

        // CONSULTAR CURSOS

        const idsCursos = [
            ...new Set(
                horariosProfesor
                    .map(h => h.id_curso)
                    .filter(id => id !== null)
            )
        ];

        let cursos = [];

        if (idsCursos.length > 0) {

            const resultadoCursos = await supabaseClient
                .from("curso")
                .select("id_curso, nombre, id_grado")
                .in("id_curso", idsCursos);

            if (resultadoCursos.error) {

                console.error(
                    "Error al consultar cursos:",
                    resultadoCursos.error
                );

            } else {

                cursos = resultadoCursos.data || [];
            }
        }

        const mapaCursos = {};

        cursos.forEach(curso => {

            mapaCursos[curso.id_curso] = {
                nombre: curso.nombre,
                id_grado: curso.id_grado
            };

        });

        // COMPLETAR INFORMACIÓN DE LOS HORARIOS

        horariosProfesor = horariosProfesor.map(horario => {

            const curso = mapaCursos[horario.id_curso];

            return {
                ...horario,

                nombre_materia:
                    mapaMaterias[horario.id_materia] ||
                    "Materia no disponible",

                nombre_curso:
                    curso?.nombre || "Curso no disponible",

                id_grado:
                    curso?.id_grado ?? null,

                nombre_grado:
                    curso
                        ? obtenerNombreGrado(curso.id_grado)
                        : "Grado no disponible"
            };

        });

        // MOSTRAR MATERIA PRINCIPAL EN INICIO

        const materiaPrincipal =
            horariosProfesor[0].nombre_materia;

        aplicarEstiloMateria(materiaPrincipal);

        // LLENAR SELECTOR DE ASISTENCIA

        horariosProfesor.forEach(horario => {

            const opcion = document.createElement("option");

            opcion.value = horario.id_horario;

            opcion.textContent =
                `${horario.dia_semana} | ` +
                `${horario.hora_inicio} - ${horario.hora_fin} | ` +
                `${horario.nombre_grado} | ` +
                `${horario.nombre_curso}`;

            selectorHorario.appendChild(opcion);

        });

        // MOSTRAR AGENDA

        mostrarAgendaSemanal();
    }

    // ==========================================
    // 11. MOSTRAR AGENDA SEMANAL
    // ==========================================

    function mostrarAgendaSemanal() {

        if (horariosProfesor.length === 0) {

            tablaAgenda.innerHTML = `
                <tr>
                    <td colspan="5">
                        No tienes horarios asignados.
                    </td>
                </tr>
            `;

            return;
        }

        const horariosOrdenados = [...horariosProfesor].sort((a, b) => {

            const diaA = ordenDias[normalizar(a.dia_semana)] || 8;
            const diaB = ordenDias[normalizar(b.dia_semana)] || 8;

            if (diaA !== diaB) return diaA - diaB;

            const gradoA = Number(a.id_grado) || 99;
            const gradoB = Number(b.id_grado) || 99;

            if (gradoA !== gradoB) return gradoA - gradoB;

            const cursoA = ordenCursos.indexOf(Number(a.id_curso));
            const cursoB = ordenCursos.indexOf(Number(b.id_curso));

            if (cursoA !== cursoB) {

                return (cursoA === -1 ? 99 : cursoA) -
                       (cursoB === -1 ? 99 : cursoB);
            }

            return String(a.hora_inicio).localeCompare(
                String(b.hora_inicio)
            );

        });

        let html = "";

        horariosOrdenados.forEach(horario => {

            html += `
                <tr>
                    <td>${escaparHTML(horario.dia_semana)}</td>

                    <td>${escaparHTML(horario.nombre_grado)}</td>

                    <td>${escaparHTML(horario.nombre_curso)}</td>

                    <td>
                        ${escaparHTML(horario.hora_inicio)}
                        -
                        ${escaparHTML(horario.hora_fin)}
                    </td>

                    <td>${escaparHTML(horario.nombre_materia)}</td>
                </tr>
            `;

        });

        tablaAgenda.innerHTML = html;
    }

    
    // ==========================================
    // 12. CONSULTAR ESTUDIANTES DE 2DO
    // ==========================================

    btnConsultar.addEventListener("click", async () => {

        mensaje.textContent = "";
        mensaje.className = "mensaje";
        btnGuardar.hidden = true;
        contenedor.innerHTML = "";

        const fecha = fechaInput.value;
        const horarioId = selectorHorario.value;

        if (!fecha || !horarioId) {
            mostrarMensaje("Selecciona una fecha y un horario.", "error");
            return;
        }

        if (fecha > obtenerFechaLocal()) {
            mostrarMensaje("No puedes registrar asistencia en una fecha futura.", "error");
            return;
        }

        const horarioActual = horariosProfesor.find(
            h => String(h.id_horario) === String(horarioId)
        );

        if (!horarioActual) {
            mostrarMensaje("El horario no pertenece a tu cuenta.", "error");
            return;
        }

        // La asistencia estudiantil solo corresponde a 2do A y B
        if (!CURSOS_SEGUNDO.includes(Number(horarioActual.id_curso))) {
            mostrarMensaje(
                "La asistencia estudiantil está habilitada únicamente para 2.º de secundaria.",
                "error"
            );
            return;
        }

        btnConsultar.disabled = true;
        btnConsultar.textContent = "Consultando...";

        try {

            // CONSULTAR LOS 30 ESTUDIANTES DE 2DO A Y B
            const { data: estudiantes, error } = await supabaseClient
            .from("estudiante")
            .select("*")
            .in("id_seccion", [1, 2])
            .order("apellido", { ascending: true });

            console.log("ESTUDIANTES RECIBIDOS:", estudiantes);
            console.log("ERROR:", error);

            if (error) throw error;

            console.log(
                "SECCIONES:",
                (estudiantes || []).map(e => e.id_seccion)
            );

            if (error) throw error;

            if (!estudiantes || estudiantes.length === 0) {

                contenedor.innerHTML = `
                    <p class="instruccion">
                        No se encontraron estudiantes de 2.º de secundaria.
                    </p>
                `;

                document.getElementById("totalEstudiantes").textContent = 0;
                mostrarMensaje("No hay estudiantes registrados para este curso.", "error");
                return;
            }

            document.getElementById("totalEstudiantes").textContent =
                estudiantes.length;

            // CONSULTAR ASISTENCIAS ANTERIORES
            const { data: asistencias, error: errorAsistencias } =
                await supabaseClient
                    .from("asistencia")
                    .select("id_estudiante, estado")
                    .eq("fecha", fecha)
                    .eq("id_horario", horarioId);

            if (errorAsistencias) throw errorAsistencias;

            const estadosGuardados = {};

            (asistencias || []).forEach(registro => {
                estadosGuardados[registro.id_estudiante] = registro.estado;
            });

            // MOSTRAR TODOS JUNTOS, SIN SEPARAR A Y B
            let html = `
                <table class="tabla-estudiantes">
                    <thead>
                        <tr>
                            <th>N.º</th>
                            <th>Estudiante</th>
                            <th>DNI</th>
                            <th>Asistencia</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            estudiantes.forEach((estudiante, indice) => {

                const nombreBusqueda = `${estudiante.nombre} ${estudiante.apellido}`;

                const estadoAnterior =
                    estadosGuardados[estudiante.id_estudiante] || "";

                html += `
                    <tr class="fila-estudiante" data-nombre="${escaparHTML(nombreBusqueda)}">
                        <td>${indice + 1}</td>

                        <td>
                            ${escaparHTML(estudiante.apellido)}
                            ${escaparHTML(estudiante.nombre)}
                        </td>

                        <td>${escaparHTML(estudiante.dni || "Sin DNI")}</td>

                        <td>
                            <select
                                class="estado-select"
                                data-estudiante="${estudiante.id_estudiante}"
                            >
                                <option value="">Seleccionar</option>

                                <option value="Presente"
                                    ${estadoAnterior === "Presente" ? "selected" : ""}>
                                    Presente
                                </option>

                                <option value="Ausente"
                                    ${estadoAnterior === "Ausente" ? "selected" : ""}>
                                    Ausente
                                </option>

                                <option value="Licencia"
                                    ${estadoAnterior === "Licencia" ? "selected" : ""}>
                                    Licencia
                                </option>
                            </select>
                        </td>
                    </tr>
                `;
            });

            html += `
                    </tbody>
                </table>
            `;

            contenedor.innerHTML = html;

            document.getElementById("fechaActividad").textContent =
            `Asistencia del ${new Date(fecha + "T12:00:00").toLocaleDateString("es-BO", {
                day: "numeric",
                month: "long",
                year: "numeric"
            })}`;

            buscarEstudiante.value = "";
            filtrarEstado.value = "Todos";

            actualizarResumenAsistencia();
            aplicarFiltrosAsistencia();

            btnGuardar.hidden = false;

            mostrarMensaje(
                `${estudiantes.length} estudiantes encontrados de 2.º de secundaria.`,
                "exito"
            );

        } catch (error) {

            console.error("Error al consultar estudiantes:", error);

            mostrarMensaje(
                "No se pudieron consultar los estudiantes. Revisa los permisos de Supabase.",
                "error"
            );

        } finally {

            btnConsultar.disabled = false;
            btnConsultar.textContent = "Consultar estudiantes";
        }
    });

    // ==========================================
    // 13. GUARDAR ASISTENCIA
    // ==========================================

    btnGuardar.addEventListener("click", async () => {

        const fecha = fechaInput.value;
        const horarioId = selectorHorario.value;

        if (!fecha || !horarioId || fecha > obtenerFechaLocal()) {

            mostrarMensaje(
                "Verifica la fecha y el horario seleccionado.",
                "error"
            );

            return;
        }

        const horarioValido = horariosProfesor.some(
            h => String(h.id_horario) === String(horarioId)
        );

        if (!horarioValido) {

            mostrarMensaje(
                "El horario seleccionado no es válido.",
                "error"
            );

            return;
        }

        const selectores =
            document.querySelectorAll(".estado-select");

        const registros = [];

        for (const selector of selectores) {

            const estado = selector.value;
            const idEstudiante = Number(selector.dataset.estudiante);

            if (!estado) {

                mostrarMensaje(
                    "Selecciona el estado de asistencia de todos los estudiantes.",
                    "error"
                );

                return;
            }

            if (!["Presente", "Ausente", "Licencia"].includes(estado)) {
                mostrarMensaje("Selecciona un estado válido.", "error");
                return;
            }

            registros.push({
                fecha: fecha,
                estado: estado,
                id_estudiante: idEstudiante,
                id_horario: Number(horarioId)
            });

        }

        if (registros.length === 0) {

            mostrarMensaje(
                "No hay registros para guardar.",
                "error"
            );

            return;
        }

        btnGuardar.disabled = true;
        btnGuardar.textContent = "Guardando...";

        try {

            const { error } = await supabaseClient
                .from("asistencia")
                .upsert(registros, {
                    onConflict: "fecha,id_estudiante,id_horario"
                });

            if (error) throw error;

            mostrarMensaje(
                "¡La asistencia se guardó correctamente!",
                "exito"
            );

        } catch (error) {

            console.error("Error al guardar asistencia:", error);

            mostrarMensaje(
                "No se pudo guardar. Revisa las políticas RLS y los permisos de la tabla asistencia.",
                "error"
            );

        } finally {

            btnGuardar.disabled = false;
            btnGuardar.textContent = "Guardar asistencia";

        }
    });

    contenedor.addEventListener("change", evento => {
    if (evento.target.classList.contains("estado-select")) {
        actualizarResumenAsistencia();
        aplicarFiltrosAsistencia();
    }
});

buscarEstudiante.addEventListener("input", aplicarFiltrosAsistencia);
filtrarEstado.addEventListener("change", aplicarFiltrosAsistencia);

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