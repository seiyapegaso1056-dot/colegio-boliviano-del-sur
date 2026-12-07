
document.addEventListener("DOMContentLoaded", async () => {

    // ==========================================
    // 1. ELEMENTOS PRINCIPALES
    // ==========================================

    const formulario = document.getElementById("formularioDocente");
    const contenedorHorarios = document.getElementById("bloquesHorarios");
    const btnAgregarHorario = document.getElementById("btnAgregarHorario");
    const btnRegistrar = document.getElementById("btnRegistrarDocente");

    const mensajeDocente = document.getElementById("mensajeDocente");
    const errorHorarios = document.getElementById("errorHorarios");

    const nombreInput = document.getElementById("nombreDocente");
    const apellidoInput = document.getElementById("apellidoDocente");
    const telefonoInput = document.getElementById("telefonoDocente");
    const correoInput = document.getElementById("correoDocente");
    const passwordInput = document.getElementById("passwordDocente");
    const materiaSelect = document.getElementById("materiaDocente");

    const campos = {
        nombre: {
            input: nombreInput,
            error: document.getElementById("errorNombre")
        },
        apellido: {
            input: apellidoInput,
            error: document.getElementById("errorApellido")
        },
        telefono: {
            input: telefonoInput,
            error: document.getElementById("errorTelefono")
        },
        correo: {
            input: correoInput,
            error: document.getElementById("errorCorreo")
        },
        password: {
            input: passwordInput,
            error: document.getElementById("errorPassword")
        },
        materia: {
            input: materiaSelect,
            error: document.getElementById("errorMateria")
        }
    };

    let cursosDisponibles = [];
    let aulasDisponibles = [];

    // ==========================================
    // 2. MENSAJES
    // ==========================================

    function mostrarMensaje(texto, tipo = "") {
        if (!mensajeDocente) return;

        mensajeDocente.textContent = texto;
        mensajeDocente.className = `mensaje-formulario ${tipo}`;
    }

    function mostrarErrorHorario(texto) {
        if (errorHorarios) {
            errorHorarios.textContent = texto;
        }
    }

    function mostrarErrorCampo(nombre, texto) {
        const campo = campos[nombre];

        if (!campo) return;

        if (campo.error) {
            campo.error.textContent = texto;
            campo.error.classList.toggle("error", Boolean(texto));
        }

        if (campo.input) {
            campo.input.classList.toggle("campo-invalido", Boolean(texto));
            campo.input.setAttribute(
                "aria-invalid",
                texto ? "true" : "false"
            );
        }
    }

    // ==========================================
    // 3. VALIDACIONES INDIVIDUALES
    // ==========================================

    const expresionNombre = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/;
    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let intentoEnvio = false;

    Object.keys(campos).forEach(nombre => {
        mostrarErrorCampo(nombre, "");
    });

    mostrarMensaje("");
    mostrarErrorHorario("");

    function validarCampo(nombre) {
        const valor = campos[nombre].input.value.trim();
        let error = "";

        switch (nombre) {

        case "nombre":
        case "apellido":

            const etiqueta = nombre === "nombre" ? "nombre" : "apellido";

            if (!valor) {
                error = `El ${etiqueta} es obligatorio.`;
            } else {

                const erroresNombre = [];

                if (!/^[A-ZÁÉÍÓÚÑÜ]/.test(valor)) {
                    erroresNombre.push("Debe iniciar con mayúscula.");
                }

                if (!expresionNombre.test(valor)) {
                    erroresNombre.push("Solo letras, no números.");
                }

                error = erroresNombre.join(" ");
            }
            break;

        case "telefono":
            if (!valor) {
                error = "El teléfono es obligatorio.";
            } else if (!/^\d{8}$/.test(valor)) {
                error = "Debe contener exactamente 8 dígitos.";
            } else if (!/^[567]/.test(valor)) {
                error = "Debe comenzar con 5, 6 o 7.";
            }
            break;

        case "correo":
            if (!valor) {
                error = "El correo electrónico es obligatorio.";
            } else if (!expresionCorreo.test(valor)) {
                error = "Ingresa un correo electrónico válido.";
            }
            break;

        case "password":
            if (!valor) {
                error = "La contraseña es obligatoria.";
            } else if (valor.length < 8) {
                error = "Debe tener al menos 8 caracteres.";
            }
            break;

        case "materia":
            if (!valor) {
                error = "Selecciona una materia.";
            }
            break;
        }

        mostrarErrorCampo(nombre, error);
        return !error;
    }


    Object.keys(campos).forEach(nombre => {

    const campo = campos[nombre];

    if (!campo.input) return;

    campo.input.addEventListener("input", () => {
        if (intentoEnvio) {
            validarCampo(nombre);
        }
    });

    campo.input.addEventListener("change", () => {
        if (intentoEnvio) {
            validarCampo(nombre);
        }
    });
});

    // ==========================================
    // 4. VERIFICAR SESIÓN
    // ==========================================

    const { data: { user }, error: errorAuth } =
        await supabaseClient.auth.getUser();

    if (errorAuth || !user) {
        window.location.href = "index 1.html";
        return;
    }

    // ==========================================
    // 5. VERIFICAR PERFIL DE SECRETARÍA
    // ==========================================

    const { data: usuario, error: errorUsuario } =
        await supabaseClient
            .from("usuario")
            .select("id_usuario, nombre, apellido, id_rol")
            .eq("auth_user_id", user.id)
            .single();

    if (errorUsuario || !usuario) {
        alert("No se encontró el perfil de Secretaría.");
        await supabaseClient.auth.signOut();
        window.location.href = "index 1.html";
        return;
    }

    const { data: rol, error: errorRol } =
        await supabaseClient
            .from("rol")
            .select("nombre_rol")
            .eq("id_rol", usuario.id_rol)
            .single();

    if (errorRol || rol?.nombre_rol !== "Secretaria") {
        alert("No tienes permiso para ingresar.");
        window.location.href = "index 1.html";
        return;
    }

    // ==========================================
    // 6. INFORMACIÓN DE SECRETARÍA
    // ==========================================

    const nombreSecretaria =
        document.getElementById("nombreSecretaria");

    const bienvenida =
        document.getElementById("bienvenidaSecretaria");

    const fechaActual =
        document.getElementById("fechaActual");

    if (nombreSecretaria) {
        nombreSecretaria.textContent =
            `${usuario.nombre} ${usuario.apellido}`;
    }

    if (bienvenida) {
        bienvenida.textContent = usuario.nombre;
    }

    if (fechaActual) {
        fechaActual.textContent =
            new Date().toLocaleDateString("es-BO", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            });
    }

    // ==========================================
    // 7. NAVEGACIÓN
    // ==========================================

    const enlaces = document.querySelectorAll(".sidebar nav a");

    const secciones = document.querySelectorAll(
        ".contenido > section"
    );

    function mostrarSeccion(id) {

        secciones.forEach(seccion => {

            const activa =
                id === "inicio"
                    ? seccion.id === "estadisticas"
                    : seccion.id === id;

            seccion.hidden = !activa;
            seccion.style.display = activa ? "block" : "none";
        });

        enlaces.forEach(enlace => {
            enlace.classList.toggle(
                "activo",
                enlace.getAttribute("href") === `#${id}`
            );
        });

        if (id === "consultaAsistencia") {

            const campoFecha = document.getElementById(
                "fechaConsultaAsistencia"
            );

            if (campoFecha && !campoFecha.value) {
                campoFecha.value = obtenerFechaLocal();
            }

            cargarAsistenciaEstudiantes();
        }
    }

    enlaces.forEach(enlace => {

        enlace.addEventListener("click", evento => {

            const destino = enlace.getAttribute("href");

            if (destino && destino.startsWith("#")) {
                evento.preventDefault();
                mostrarSeccion(destino.substring(1));
            }
        });
    });

    mostrarSeccion("inicio");

// ==========================================
// 8. ESTADÍSTICAS
// ==========================================

async function cargarEstadisticas() {

    const totalEstudiantes =
        document.getElementById("totalEstudiantes");

    const totalPresentes =
        document.getElementById("totalPresentes");

    const totalAusentes =
        document.getElementById("totalAusentes");

    const totalDocentesAusentes =
        document.getElementById("totalDocentesAusentes");

    // Obtener la fecha local.
    const hoy = obtenerFechaLocal();

    // Contar estudiantes registrados.
    const resultadoEstudiantes = await supabaseClient
        .from("estudiante")
        .select("*", { count: "exact", head: true });

    if (resultadoEstudiantes.error) {

        console.error(
            "Error al contar estudiantes:",
            resultadoEstudiantes.error
        );

        if (totalEstudiantes) {
            totalEstudiantes.textContent = "--";
        }

    } else if (totalEstudiantes) {

        totalEstudiantes.textContent =
            resultadoEstudiantes.count ?? 0;
    }

    // Consultar ambas asistencias.
    const [
        resultadoAsistencia,
        resultadoAsistenciaDocentes
    ] = await Promise.all([

        supabaseClient
            .from("asistencia")
            .select("estado")
            .eq("fecha", hoy),

        supabaseClient
            .from("asistencia_docente")
            .select("estado")
            .eq("fecha", hoy)
    ]);

    // PRESENTES Y AUSENTES DE ESTUDIANTES.

    if (resultadoAsistencia.error) {

        console.error(
            "Error al cargar asistencia de estudiantes:",
            resultadoAsistencia.error
        );

        if (totalPresentes) totalPresentes.textContent = "--";
        if (totalAusentes) totalAusentes.textContent = "--";

    } else {

        const registros = resultadoAsistencia.data || [];

        if (totalPresentes) {
            totalPresentes.textContent =
                registros.filter(r => r.estado === "Presente").length;
        }

        if (totalAusentes) {
            totalAusentes.textContent =
                registros.filter(r => r.estado === "Ausente").length;
        }
    }

    // DOCENTES AUSENTES.

    if (resultadoAsistenciaDocentes.error) {

        console.error(
            "Error al cargar asistencia de docentes:",
            resultadoAsistenciaDocentes.error
        );

        if (totalDocentesAusentes) {
            totalDocentesAusentes.textContent = "--";
        }

    } else {

        const registrosDocentes =
            resultadoAsistenciaDocentes.data || [];

        if (totalDocentesAusentes) {
            totalDocentesAusentes.textContent =
                registrosDocentes.filter(
                    r => r.estado === "Falta"
                ).length;
        }
    }
}

    // ==========================================
    // 8.1 CONSULTAR ASISTENCIA DE ESTUDIANTES
    // ==========================================

    async function cargarAsistenciaEstudiantes() {

        const tabla = document.getElementById(
            "tablaAsistenciaEstudiantes"
        );
        const mensaje = document.getElementById(
            "mensajeConsultaAsistencia"
        );
        const campoFecha = document.getElementById(
            "fechaConsultaAsistencia"
        );

        if (!tabla || !mensaje || !campoFecha) return;

        const fecha = campoFecha.value;

        if (!fecha) {

            tabla.innerHTML = `
                <tr>
                    <td colspan="6">
                        Selecciona una fecha para consultar.
                    </td>
                </tr>
            `;

            mensaje.textContent = "Selecciona una fecha.";
            mensaje.className = "mensaje-formulario";

            return;
        }

        tabla.innerHTML = `
            <tr>
                <td colspan="6">Cargando registros...</td>
            </tr>
        `;

        mensaje.textContent = "Consultando asistencias...";
        mensaje.className = "mensaje-formulario";

        try {

            const [
                resultadoAsistencias,
                resultadoEstudiantes,
                resultadoHorarios,
                resultadoCursos,
                resultadoSecciones,
                resultadoMaterias
            ] = await Promise.all([

                supabaseClient
                    .from("asistencia")
                    .select(`
                        id_asistencia,
                        fecha,
                        estado,
                        observacion,
                        id_estudiante,
                        id_horario
                    `)
                    .eq("fecha", fecha)
                    .order("id_asistencia", { ascending: true }),

                supabaseClient
                    .from("estudiante")
                    .select(`
                        id_estudiante,
                        nombre,
                        apellido,
                        id_seccion,
                        id_curso
                    `),

                supabaseClient
                    .from("horario")
                    .select(`
                        id_horario,
                        id_materia,
                        id_seccion,
                        id_curso
                    `),

                supabaseClient
                    .from("curso")
                    .select("id_curso, nombre"),

                supabaseClient
                    .from("seccion")
                    .select("id_seccion, nombre"),

                supabaseClient
                    .from("materia")
                    .select("id_materia, nombre")
            ]);

            const error =
                resultadoAsistencias.error ||
                resultadoEstudiantes.error ||
                resultadoHorarios.error ||
                resultadoCursos.error ||
                resultadoSecciones.error ||
                resultadoMaterias.error;

            if (error) throw error;

            const asistencias = resultadoAsistencias.data || [];

            if (asistencias.length === 0) {

                tabla.innerHTML = `
                    <tr>
                        <td colspan="6">
                            No hay registros de asistencia para la fecha
                            seleccionada.
                        </td>
                    </tr>
                `;

                mensaje.textContent =
                    "No existen registros de asistencia de estudiantes " +
                    "para la fecha seleccionada.";
                mensaje.className = "mensaje-formulario";

                return;
            }

            const mapaEstudiantes = new Map(
                (resultadoEstudiantes.data || []).map(estudiante => [
                    Number(estudiante.id_estudiante),
                    estudiante
                ])
            );

            const mapaHorarios = new Map(
                (resultadoHorarios.data || []).map(horario => [
                    Number(horario.id_horario),
                    horario
                ])
            );

            const mapaCursos = new Map(
                (resultadoCursos.data || []).map(curso => [
                    Number(curso.id_curso),
                    curso.nombre
                ])
            );

            const mapaSecciones = new Map(
                (resultadoSecciones.data || []).map(seccion => [
                    Number(seccion.id_seccion),
                    seccion.nombre
                ])
            );

            const mapaMaterias = new Map(
                (resultadoMaterias.data || []).map(materia => [
                    Number(materia.id_materia),
                    materia.nombre
                ])
            );

            tabla.innerHTML = "";

            asistencias.forEach(registro => {

                const estudiante =
                    mapaEstudiantes.get(
                        Number(registro.id_estudiante)
                    ) || {};

                const horario =
                    mapaHorarios.get(
                        Number(registro.id_horario)
                    ) || {};

                const nombreEstudiante = [
                    estudiante.apellido,
                    estudiante.nombre
                ].filter(Boolean).join(" ") ||
                    "Estudiante no disponible";

                const idCurso =
                    estudiante.id_curso ?? horario.id_curso;

                const idSeccion =
                    estudiante.id_seccion ?? horario.id_seccion;

                const nombreCurso =
                    mapaCursos.get(Number(idCurso)) || "Sin curso";

                const nombreSeccion =
                    mapaSecciones.get(Number(idSeccion)) || "Sin sección";

                const nombreMateria =
                    mapaMaterias.get(Number(horario.id_materia)) ||
                    "Sin materia";

                const fechaTexto =
                    String(fecha).split("-").reverse().join("/");

                const fila = document.createElement("tr");

                const valores = [
                    nombreEstudiante,
                    nombreCurso,
                    nombreSeccion,
                    nombreMateria,
                    fechaTexto,
                    registro.estado || "Sin estado"
                ];

                valores.forEach(valor => {
                    const celda = document.createElement("td");
                    celda.textContent = valor ?? "";
                    fila.appendChild(celda);
                });

                if (registro.observacion) {
                    fila.lastElementChild.setAttribute(
                        "title",
                        String(registro.observacion)
                    );
                }

                tabla.appendChild(fila);
            });

            mensaje.textContent =
                `Se cargaron ${asistencias.length} registro(s) ` +
                "de asistencia.";
            mensaje.className = "mensaje-formulario exito";

        } catch (error) {

            console.error(
                "Error al consultar asistencia de estudiantes:",
                error
            );

            tabla.innerHTML = `
                <tr>
                    <td colspan="6">
                        No se pudieron cargar los registros.
                        Revisa la consola.
                    </td>
                </tr>
            `;

            mensaje.textContent =
                "No se pudo consultar la asistencia: " +
                (error.message || "Error desconocido");
            mensaje.className = "mensaje-formulario error";
        }
    }

    // Fecha inicial y actualización automática al cambiarla.
    const fechaConsultaAsistencia =
        document.getElementById("fechaConsultaAsistencia");

    if (fechaConsultaAsistencia) {

        if (!fechaConsultaAsistencia.value) {
            fechaConsultaAsistencia.value = obtenerFechaLocal();
        }

        fechaConsultaAsistencia.addEventListener(
            "change",
            cargarAsistenciaEstudiantes
        );
    }

    // ==========================================
    // 9. CARGAR MATERIAS
    // ==========================================

    async function cargarMaterias() {

        if (!materiaSelect) {
            console.error("No existe el selector materiaDocente.");
            return false;
        }

        materiaSelect.innerHTML =
            '<option value="">Selecciona una materia</option>';

        const { data, error } = await supabaseClient
            .from("materia")
            .select("id_materia, nombre")
            .order("nombre");

        if (error) {
            console.error("Error al cargar materias:", error);
            mostrarMensaje("No se pudieron cargar las materias.", "error");
            return false;
        }

        const materiasUnicas = [
            ...new Map(
                (data || []).map(materia => [
                    materia.nombre.trim().toLowerCase(),
                    materia
                ])
            ).values()
        ];

        materiasUnicas.forEach(materia => {

            const opcion = document.createElement("option");

            opcion.value = materia.id_materia;
            opcion.textContent = materia.nombre;

            materiaSelect.appendChild(opcion);
        });

        return true;
    }

    // ==========================================
    // 10. CARGAR LOS SEIS CURSOS Y SUS AULAS
    // ==========================================

    async function cargarCursosYAulas() {

        const { data: cursos, error: errorCursos } =
            await supabaseClient
                .from("curso")
                .select("id_curso, nombre");

        if (errorCursos) {
            console.error("Error al cargar cursos:", errorCursos);
            mostrarMensaje("No se pudieron cargar los cursos.", "error");
            return false;
        }

        console.log("Cursos recibidos:", cursos);

        // Orden académico: 1ro, 2do, 3ro, 4to, 5to, 6to.
        const ordenCursos = [3, 8, 7, 4, 6, 5];

        cursosDisponibles = ordenCursos
            .map(id =>
                (cursos || []).find(
                    curso => Number(curso.id_curso) === id
                )
            )
            .filter(Boolean);

        console.log("Cursos seleccionados:", cursosDisponibles);

        if (cursosDisponibles.length !== 6) {

            console.error(
                "No se encontraron los seis cursos.",
                cursosDisponibles
            );

            mostrarMensaje(
                "Faltan cursos en la consulta de Supabase. Revisa la consola.",
                "error"
            );

            return false;
        }

        const { data: aulas, error: errorAulas } =
            await supabaseClient
                .from("aula")
                .select("id_aula, nombre, id_curso");

        if (errorAulas) {
            console.error("Error al cargar aulas:", errorAulas);
            mostrarMensaje("No se pudieron cargar las aulas.", "error");
            return false;
        }

        aulasDisponibles = aulas || [];

        console.log("Aulas recibidas:", aulasDisponibles);

        return true;
    }

    // ==========================================
    // 11. CREAR BLOQUE DE HORARIO
    // ==========================================

    function crearBloqueHorario() {

        const bloque = document.createElement("div");
        bloque.className = "bloque-horario";

        const grupoCurso = document.createElement("div");
        grupoCurso.className = "campo";

        const labelCurso = document.createElement("label");
        labelCurso.textContent = "Curso";

        const selectCurso = document.createElement("select");
        selectCurso.required = true;

        selectCurso.innerHTML =
            '<option value="">Selecciona un curso</option>';

        cursosDisponibles.forEach(curso => {

            const opcion = document.createElement("option");

            opcion.value = curso.id_curso;
            opcion.textContent = curso.nombre;

            selectCurso.appendChild(opcion);
        });

        const errorCurso = document.createElement("small");
        errorCurso.className = "ayuda-campo";

        grupoCurso.append(labelCurso, selectCurso, errorCurso);

        // AULA

        const grupoAula = document.createElement("div");
        grupoAula.className = "campo";

        const labelAula = document.createElement("label");
        labelAula.textContent = "Aula";

        const selectAula = document.createElement("select");
        selectAula.required = true;
        selectAula.disabled = true;

        selectAula.innerHTML =
            '<option value="">Primero selecciona un curso</option>';

        const errorAula = document.createElement("small");
        errorAula.className = "ayuda-campo";

        grupoAula.append(labelAula, selectAula, errorAula);

        // DÍA

        const grupoDia = document.createElement("div");
        grupoDia.className = "campo";

        const labelDia = document.createElement("label");
        labelDia.textContent = "Día";

        const selectDia = document.createElement("select");
        selectDia.required = true;

        selectDia.innerHTML =
            '<option value="">Selecciona un día</option>';

        ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"]
            .forEach(dia => {

                const opcion = document.createElement("option");

                opcion.value = dia;
                opcion.textContent = dia;

                selectDia.appendChild(opcion);
            });

        const errorDia = document.createElement("small");
        errorDia.className = "ayuda-campo";

        grupoDia.append(labelDia, selectDia, errorDia);

        // HORA INICIO

        const grupoInicio = document.createElement("div");
        grupoInicio.className = "campo";

        const labelInicio = document.createElement("label");
        labelInicio.textContent = "Hora de inicio";

        const inputInicio = document.createElement("input");
        inputInicio.type = "time";
        inputInicio.required = true;

        const errorInicio = document.createElement("small");
        errorInicio.className = "ayuda-campo";

        grupoInicio.append(labelInicio, inputInicio, errorInicio);

        // HORA FIN

        const grupoFin = document.createElement("div");
        grupoFin.className = "campo";

        const labelFin = document.createElement("label");
        labelFin.textContent = "Hora de finalización";

        const inputFin = document.createElement("input");
        inputFin.type = "time";
        inputFin.required = true;

        const errorFin = document.createElement("small");
        errorFin.className = "ayuda-campo";

        grupoFin.append(labelFin, inputFin, errorFin);

        // ELIMINAR

        const btnEliminar = document.createElement("button");

        btnEliminar.type = "button";
        btnEliminar.textContent = "Eliminar horario";
        btnEliminar.className = "btn-eliminar-horario";

        btnEliminar.addEventListener("click", () => {
            bloque.remove();
            mostrarErrorHorario("");
        });

        // CAMBIAR CURSO Y CARGAR SUS AULAS

        selectCurso.addEventListener("change", () => {

            selectAula.innerHTML = "";
            errorCurso.textContent = "";
            errorAula.textContent = "";

            const idCurso = Number(selectCurso.value);

            const aulasDelCurso = aulasDisponibles.filter(
                aula => Number(aula.id_curso) === idCurso
            );

            const inicial = document.createElement("option");
            inicial.value = "";

            if (!idCurso) {

                inicial.textContent = "Primero selecciona un curso";
                selectAula.disabled = true;

            } else if (aulasDelCurso.length === 0) {

                inicial.textContent = "No hay aulas para este curso";
                selectAula.disabled = true;

            } else {

                inicial.textContent = "Selecciona un aula";
                selectAula.disabled = false;
            }

            selectAula.appendChild(inicial);

            aulasDelCurso.forEach(aula => {

                const opcion = document.createElement("option");

                opcion.value = aula.id_aula;
                opcion.textContent = aula.nombre;

                selectAula.appendChild(opcion);
            });
        });

        bloque.append(
            grupoCurso,
            grupoAula,
            grupoDia,
            grupoInicio,
            grupoFin,
            btnEliminar
        );

        contenedorHorarios.appendChild(bloque);
    }

    // ==========================================
    // 12. BOTÓN AGREGAR HORARIO
    // ==========================================

    if (btnAgregarHorario) {

        btnAgregarHorario.addEventListener("click", evento => {

            evento.preventDefault();

            crearBloqueHorario();
            mostrarErrorHorario("");
        });

    } else {
        console.error("No se encontró btnAgregarHorario en el HTML.");
    }

    // ==========================================
    // 13. VALIDAR HORARIOS
    // ==========================================

    function obtenerHorarios() {

        const bloques = contenedorHorarios.querySelectorAll(
            ".bloque-horario"
        );

        const horarios = [];
        let hayErrores = false;

        if (bloques.length === 0) {
            mostrarErrorHorario("Agrega al menos un horario.");
            return null;
        }

        bloques.forEach((bloque, indice) => {

            const selects = bloque.querySelectorAll("select");
            const inputs = bloque.querySelectorAll('input[type="time"]');
            const errores = bloque.querySelectorAll("small");

            const selectCurso = selects[0];
            const selectAula = selects[1];
            const selectDia = selects[2];

            const inputInicio = inputs[0];
            const inputFin = inputs[1];

            const errorCurso = errores[0];
            const errorAula = errores[1];
            const errorDia = errores[2];
            const errorInicio = errores[3];
            const errorFin = errores[4];

            const idCurso = Number(selectCurso.value);
            const idAula = Number(selectAula.value);
            const dia = selectDia.value;

            const horaInicio = inputInicio.value;
            const horaFin = inputFin.value;

            [errorCurso, errorAula, errorDia, errorInicio, errorFin]
                .forEach(error => error.textContent = "");

            if (!idCurso) {
                errorCurso.textContent = "Selecciona un curso.";
                hayErrores = true;
            }

            if (!idAula) {
                errorAula.textContent = "Selecciona un aula.";
                hayErrores = true;
            }

            if (!dia) {
                errorDia.textContent = "Selecciona un día.";
                hayErrores = true;
            }

            if (!horaInicio) {
                errorInicio.textContent = "Indica la hora de inicio.";
                hayErrores = true;
            }

            if (!horaFin) {
                errorFin.textContent = "Indica la hora de finalización.";
                hayErrores = true;
            }

            if (
                idCurso &&
                idAula &&
                !aulasDisponibles.some(aula =>
                    Number(aula.id_aula) === idAula &&
                    Number(aula.id_curso) === idCurso
                )
            ) {
                errorAula.textContent =
                    "El aula no corresponde al curso seleccionado.";
                hayErrores = true;
            }

            if (horaInicio && horaFin && horaInicio >= horaFin) {
                errorFin.textContent =
                    "La hora final debe ser posterior a la inicial.";
                hayErrores = true;
            }

            if (
                !idCurso ||
                !idAula ||
                !dia ||
                !horaInicio ||
                !horaFin ||
                (horaInicio && horaFin && horaInicio >= horaFin)
            ) {
                return;
            }

            horarios.push({
                id_curso: idCurso,
                id_aula: idAula,
                dia_semana: dia,
                hora_inicio: horaInicio,
                hora_fin: horaFin
            });
        });

        // COMPROBAR CRUCES DE HORARIOS

        for (let i = 0; i < horarios.length; i++) {

            for (let j = i + 1; j < horarios.length; j++) {

                const primero = horarios[i];
                const segundo = horarios[j];

                const mismoDia =
                    primero.dia_semana === segundo.dia_semana;

                const seCruzan =
                    primero.hora_inicio < segundo.hora_fin &&
                    segundo.hora_inicio < primero.hora_fin;

                if (mismoDia && seCruzan) {
                    mostrarErrorHorario(
                        `Los horarios ${i + 1} y ${j + 1} se cruzan el ${primero.dia_semana}.`
                    );

                    hayErrores = true;
                }
            }
        }

        if (hayErrores) {
            if (!errorHorarios.textContent) {
                mostrarErrorHorario("Revisa los campos de los horarios.");
            }

            return null;
        }

        mostrarErrorHorario("");
        return horarios;
    }

    // ==========================================
    // 14. REGISTRAR DOCENTE
    // ==========================================

    formulario.addEventListener("submit", async evento => {

        evento.preventDefault();

        intentoEnvio = true;

        mostrarMensaje("");
        mostrarErrorHorario("");

        // VALIDAR TODOS LOS CAMPOS

        let formularioValido = true;

        Object.keys(campos).forEach(nombre => {

            if (!validarCampo(nombre)) {
                formularioValido = false;
            }
        });

        const horarios = obtenerHorarios();

        if (!horarios) {
            formularioValido = false;
        }

        if (!formularioValido) {

            mostrarMensaje(
                "Revisa los campos señalados antes de continuar.",
                "error"
            );

            return;
        }

        const nombre = nombreInput.value.trim();
        const apellido = apellidoInput.value.trim();
        const telefono = telefonoInput.value.trim();
        const correo = correoInput.value.trim();
        const password = passwordInput.value;
        const idMateria = Number(materiaSelect.value);

        btnRegistrar.disabled = true;
        btnRegistrar.textContent = "Registrando...";

        try {

            // Comprobar sesión

            const { data: { session }, error: errorSesion } =
            await supabaseClient.auth.getSession();

            console.log("¿Hay sesión activa?:", Boolean(session));
            console.log("Error de sesión:", errorSesion?.message || "Ninguno");
            
            // Registrar docente

            const { data, error } =
                await supabaseClient.functions.invoke(
                    "registrar-docentes",
                    {
                        body: {
                            nombre,
                            apellido,
                            telefono,
                            correo,
                            password,
                            id_materia: idMateria,
                            horarios
                        }
                    }
                );

            if (error) {

                let detalle = null;

                try {
                    detalle = await error.context.clone().json();
                } catch (e) {
                    console.log("No se pudo leer la respuesta del servidor.");
                }
                console.log("DETALLE DEL SERVIDOR:", detalle);

                throw new Error(
                    detalle?.error ||
                    error.message ||
                    "No se pudo registrar al docente."
                );
            }
            mostrarMensaje(
                data?.message ||
                "¡Docente registrado correctamente!",
                "exito"
            );

            formulario.reset();

            intentoEnvio = false;

            Object.keys(campos).forEach(nombre => {
                mostrarErrorCampo(nombre, "");
            });

            contenedorHorarios.innerHTML = "";
            crearBloqueHorario();

            mostrarErrorHorario("");

            await cargarDocentes();
            await cargarAsistenciaDocentes();

        } catch (error) {

            console.error("Error al registrar docente:", error);

            mostrarMensaje(
                error.message || "Ocurrió un error al registrar.",
                "error"
            );

        } finally {

            btnRegistrar.disabled = false;
            btnRegistrar.textContent = "Registrar docente";
        }
    });

    // ==========================================
    // 15. CERRAR SESIÓN
    // ==========================================

    const btnCerrarSesion =
        document.getElementById("cerrarSesion");

    if (btnCerrarSesion) {

        btnCerrarSesion.addEventListener("click", async () => {

            const confirmar = confirm(
                "¿Deseas cerrar tu sesión?"
            );

            if (!confirmar) return;

            const { error } =
                await supabaseClient.auth.signOut();

            if (error) {
                alert("No se pudo cerrar la sesión.");
                console.error(error);
                return;
            }

            window.location.href = "index 1.html";
        });
    }

// ==========================================
// 16. CARGAR DOCENTES REGISTRADOS
// ==========================================


async function cargarDocentes() {

    const tabla = document.getElementById("tablaDocentes");

    if (!tabla) return;

    tabla.innerHTML = `
        <tr>
            <td colspan="6">Cargando docentes...</td>
        </tr>
    `;

    try {

        const [
            resultadoDocentes,
            resultadoHorarios,
            resultadoMaterias,
            resultadoCursos,
            resultadoAulas,
            resultadoUsuarios
        ] = await Promise.all([

            supabaseClient
                .from("docente")
                .select("id_docente, nombre, apellido, especialidad, telefono"),

            supabaseClient
                .from("horario")
                .select(`
                    id_horario,
                    dia_semana,
                    hora_inicio,
                    hora_fin,
                    id_materia,
                    id_aula,
                    id_docente,
                    id_curso
                `),

            supabaseClient
                .from("materia")
                .select("id_materia, nombre"),

            supabaseClient
                .from("curso")
                .select("id_curso, nombre"),

            supabaseClient
                .from("aula")
                .select("id_aula, nombre"),

            supabaseClient
            .from("usuario")
            .select("id_usuario, id_docente, activo")
            .eq("id_rol", 2)
            .not("id_docente", "is", null)
        ]);

        if (resultadoDocentes.error) throw resultadoDocentes.error;
        if (resultadoHorarios.error) throw resultadoHorarios.error;
        if (resultadoMaterias.error) throw resultadoMaterias.error;
        if (resultadoCursos.error) throw resultadoCursos.error;
        if (resultadoAulas.error) throw resultadoAulas.error;
        if (resultadoUsuarios.error) throw resultadoUsuarios.error;

        const docentes = resultadoDocentes.data || [];
        const horarios = resultadoHorarios.data || [];
        const materias = resultadoMaterias.data || [];
        const cursos = resultadoCursos.data || [];
        const aulas = resultadoAulas.data || [];
        const usuarios = resultadoUsuarios.data || [];

        if (docentes.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="6">No hay docentes registrados.</td>
                </tr>
            `;
            return;
        }

        const ordenCursos = [3, 8, 7, 4, 6, 5];

        function escapar(texto) {
            return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[caracter]);
        }

        function obtenerNombreCurso(idCurso) {
            const curso = cursos.find(c =>
                Number(c.id_curso) === Number(idCurso)
            );

            return curso?.nombre || "Curso no disponible";
        }

        tabla.innerHTML = "";

        docentes.forEach(docente => {

            const horariosDocente = horarios
                .filter(h =>
                    Number(h.id_docente) === Number(docente.id_docente)
                )
                .sort((a, b) => {

                    const posicionA = ordenCursos.indexOf(
                        Number(a.id_curso)
                    );

                    const posicionB = ordenCursos.indexOf(
                        Number(b.id_curso)
                    );

                    return posicionA - posicionB;
                });

            const usuarioDocente = usuarios.find(u =>
                Number(u.id_docente) === Number(docente.id_docente)
            );

            const estado = usuarioDocente
                ? (usuarioDocente.activo ? "Activo" : "Inactivo")
                : "No disponible";

            const materiasDocente = [
                ...new Set(
                    horariosDocente.map(h => {

                        const materia = materias.find(m =>
                            Number(m.id_materia) === Number(h.id_materia)
                        );

                        return materia?.nombre;

                    }).filter(Boolean)
                )
            ];

            const especialidad = materiasDocente.length
                ? materiasDocente.join(", ")
                : (docente.especialidad || "No especificada");

            const informacionHorarios = horariosDocente.length

                ? horariosDocente.map(h => {

                    const curso = obtenerNombreCurso(h.id_curso);

                    const aula = aulas.find(a =>
                        Number(a.id_aula) === Number(h.id_aula)
                    );

                    const materia = materias.find(m =>
                        Number(m.id_materia) === Number(h.id_materia)
                    );

                    const inicio = h.hora_inicio
                        ? String(h.hora_inicio).slice(0, 5)
                        : "--:--";

                    const fin = h.hora_fin
                        ? String(h.hora_fin).slice(0, 5)
                        : "--:--";

                    return `
                        <div class="horario-docente">
                            <strong>${escapar(curso)}</strong>
                            <br>
                            <span>
                                ${escapar(h.dia_semana)}
                                · ${escapar(inicio)} - ${escapar(fin)}
                            </span>
                            <br>
                            <span>
                                Aula: ${escapar(aula?.nombre || "No disponible")}
                            </span>
                            <br>
                            <span>
                                Materia: ${escapar(materia?.nombre || "No disponible")}
                            </span>
                        </div>
                    `;

                }).join("")

                : `<span class="sin-horario">Sin horario asignado</span>`;

            // ==========================================
            // BOTONES DE ACTIVAR E INACTIVAR
            // ==========================================

            let acciones = "—";

            if (usuarioDocente) {

                acciones = usuarioDocente.activo

                    ? `
                        <button
                            type="button"
                            class="btn-inactivar-docente"
                            data-id-docente="${Number(docente.id_docente)}"
                            data-activo="false"
                        >
                            Inactivar
                        </button>
                    `

                    : `
                        <button
                            type="button"
                            class="btn-activar-docente"
                            data-id-docente="${Number(docente.id_docente)}"
                            data-activo="true"
                        >
                            Activar
                        </button>
                    `;
            }

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>
                    <strong>
                        ${escapar(docente.nombre)}
                        ${escapar(docente.apellido)}
                    </strong>
                </td>

                <td>${escapar(especialidad)}</td>

                <td>
                    ${
                        horariosDocente.length
                            ? [
                                ...new Set(
                                    horariosDocente.map(h =>
                                        obtenerNombreCurso(h.id_curso)
                                    )
                                )
                            ].map(escapar).join(", ")
                            : "Sin curso"
                    }
                </td>

                <td class="columna-horarios">
                    ${informacionHorarios}
                </td>

                <td>
                    <span class="estado-docente ${
                        estado === "Activo" ? "activo" : "inactivo"
                    }">
                        ${escapar(estado)}
                    </span>
                </td>

                <td class="acciones-docente">
                    ${acciones}
                </td>
            `;

            tabla.appendChild(fila);
        });

        console.log("Docentes cargados correctamente:", docentes);

    } catch (error) {

        console.error("Error al cargar docentes:", error);

        tabla.innerHTML = `
            <tr>
                <td colspan="6">
                    No se pudieron cargar los docentes.
                    Revisa la consola.
                </td>
            </tr>
        `;
    }
}

// ==========================================
// ACTIVAR E INACTIVAR DOCENTES
// ==========================================

const tablaAccionesDocentes = document.getElementById("tablaDocentes");

if (tablaAccionesDocentes) {

    tablaAccionesDocentes.addEventListener("click", async evento => {

        const boton = evento.target.closest(
            ".btn-activar-docente, .btn-inactivar-docente"
        );

        if (!boton) return;

        const idDocente = Number(boton.dataset.idDocente);
        const nuevoEstado = boton.dataset.activo === "true";

        const accion = nuevoEstado ? "activar" : "inactivar";

        const confirmado = confirm(
            `¿Deseas ${accion} la cuenta de este docente?`
        );

        if (!confirmado) return;

        boton.disabled = true;
        boton.textContent = nuevoEstado ? "Activando..." : "Inactivando...";

        try {

            const { data, error } =
                await supabaseClient.functions.invoke(
                    "gestionar-estado-docente",
                    {
                        body: {
                            id_docente: idDocente,
                            activo: nuevoEstado
                        }
                    }
                );

            if (error) {

                let detalle = null;

                try {
                    detalle = await error.context.clone().json();
                } catch (e) {
                    console.log("No se pudo leer el detalle del servidor.");
                }

                throw new Error(
                    detalle?.error ||
                    error.message ||
                    "No se pudo actualizar el estado."
                );
            }

            if (data?.error) {
                throw new Error(data.error);
            }

            alert(
                data?.message ||
                "Estado del docente actualizado correctamente."
            );

            await cargarDocentes();

        } catch (error) {

            console.error("Error al cambiar estado:", error);

            alert(
                error.message ||
                "No se pudo actualizar el estado del docente."
            );

            boton.disabled = false;
            boton.textContent = nuevoEstado ? "Activar" : "Inactivar";
        }
    });
}

// ==========================================
// 17. ASISTENCIA DE DOCENTES
// ==========================================

const fechaAsistencia = document.getElementById(
    "fechaAsistenciaDocente"
);

const btnGuardarAsistencia = document.getElementById(
    "btnGuardarAsistenciaDocente"
);

const mensajeAsistencia = document.getElementById(
    "mensajeAsistenciaDocente"
);


// Obtener fecha local.
function obtenerFechaLocal() {

    const fecha = new Date();

    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}


// Mostrar mensajes.
function mostrarMensajeAsistencia(texto, tipo = "") {

    if (!mensajeAsistencia) return;

    mensajeAsistencia.textContent = texto;
    mensajeAsistencia.className =
        `mensaje-formulario ${tipo}`;
}


// Escapar texto.
function escaparAsistencia(texto) {

    return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}


// Cargar asistencia.
async function cargarAsistenciaDocentes() {

    const tabla = document.getElementById(
        "tablaAsistenciaDocentes"
    );

    if (!tabla || !fechaAsistencia) return;

    const fecha = fechaAsistencia.value;

    if (!fecha) {
        tabla.innerHTML = `
            <tr>
                <td colspan="4">Selecciona una fecha.</td>
            </tr>
        `;
        return;
    }

    tabla.innerHTML = `
        <tr>
            <td colspan="4">Cargando docentes...</td>
        </tr>
    `;

    try {

        const [
            resultadoDocentes,
            resultadoHorarios,
            resultadoMaterias,
            resultadoAsistencias
        ] = await Promise.all([

            supabaseClient
                .from("docente")
                .select("id_docente, nombre, apellido, especialidad"),

            supabaseClient
                .from("horario")
                .select("id_docente, id_materia"),

            supabaseClient
                .from("materia")
                .select("id_materia, nombre"),

            supabaseClient
                .from("asistencia_docente")
                .select("id_docente, fecha, estado")
                .eq("fecha", fecha)
        ]);

        const error =
            resultadoDocentes.error ||
            resultadoHorarios.error ||
            resultadoMaterias.error ||
            resultadoAsistencias.error;

        if (error) throw error;

        const docentes = resultadoDocentes.data || [];
        const horarios = resultadoHorarios.data || [];
        const materias = resultadoMaterias.data || [];
        const asistencias = resultadoAsistencias.data || [];

        tabla.innerHTML = "";

        if (docentes.length === 0) {

            tabla.innerHTML = `
                <tr>
                    <td colspan="4">No hay docentes registrados.</td>
                </tr>
            `;

            return;
        }

        docentes.forEach(docente => {

            const materiasDocente = [
                ...new Set(
                    horarios
                        .filter(h =>
                            Number(h.id_docente) === Number(docente.id_docente)
                        )
                        .map(h => {

                            const materia = materias.find(m =>
                                Number(m.id_materia) === Number(h.id_materia)
                            );

                            return materia?.nombre;

                        })
                        .filter(Boolean)
                )
            ];

            const materiaTexto = materiasDocente.length
                ? materiasDocente.join(", ")
                : (docente.especialidad || "No especificada");

            const registro = asistencias.find(a =>
                Number(a.id_docente) === Number(docente.id_docente)
            );

            const estadoGuardado = registro?.estado || "";

            const fechaTexto = fecha.split("-").reverse().join("/");

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>
                    ${escaparAsistencia(docente.nombre)}
                    ${escaparAsistencia(docente.apellido)}
                </td>

                <td>${escaparAsistencia(materiaTexto)}</td>

                <td>${escaparAsistencia(fechaTexto)}</td>

                <td>
                    <select
                        class="estado-asistencia-docente"
                        data-id-docente="${Number(docente.id_docente)}"
                        aria-label="Estado de asistencia"
                    >
                        <option value="">Seleccionar</option>

                        <option value="Asistencia"
                            ${estadoGuardado === "Asistencia" ? "selected" : ""}>
                            Asistencia
                        </option>

                        <option value="Licencia"
                            ${estadoGuardado === "Licencia" ? "selected" : ""}>
                            Licencia
                        </option>

                        <option value="Falta"
                            ${estadoGuardado === "Falta" ? "selected" : ""}>
                            Falta
                        </option>
                    </select>
                </td>
            `;

            tabla.appendChild(fila);
        });

        mostrarMensajeAsistencia(
            asistencias.length
                ? "Se cargaron los registros de esta fecha."
                : "Todavía no hay asistencia registrada para esta fecha."
        );

    } catch (error) {

        console.error("Error al cargar asistencia:", error);

        tabla.innerHTML = `
            <tr>
                <td colspan="4">
                    No se pudieron cargar los datos.
                    Revisa la consola.
                </td>
            </tr>
        `;

        mostrarMensajeAsistencia(
            "Ocurrió un error al consultar la asistencia.",
            "error"
        );
    }
}


// Guardar asistencia.
async function guardarAsistenciaDocentes() {

    if (!fechaAsistencia || !btnGuardarAsistencia) return;

    const fecha = fechaAsistencia.value;

    if (!fecha) {
        mostrarMensajeAsistencia(
            "Selecciona una fecha antes de guardar.",
            "error"
        );
        return;
    }

    const selectores = document.querySelectorAll(
        "#tablaAsistenciaDocentes .estado-asistencia-docente"
    );

    if (selectores.length === 0) {
        mostrarMensajeAsistencia(
            "No hay docentes para registrar.",
            "error"
        );
        return;
    }

    const registros = [];
    let hayPendientes = false;

    selectores.forEach(selector => {

        const estado = selector.value;

        if (!estado) {
            hayPendientes = true;
            selector.classList.add("campo-invalido");
            return;
        }

        selector.classList.remove("campo-invalido");

        registros.push({
            id_docente: Number(selector.dataset.idDocente),
            fecha: fecha,
            estado: estado
        });
    });

    if (hayPendientes) {
        mostrarMensajeAsistencia(
            "Selecciona un estado para cada docente.",
            "error"
        );
        return;
    }

    btnGuardarAsistencia.disabled = true;
    btnGuardarAsistencia.textContent = "Guardando...";

    try {

        const { error } = await supabaseClient
            .from("asistencia_docente")
            .upsert(registros, {
                onConflict: "id_docente,fecha"
            });

        if (error) throw error;

        mostrarMensajeAsistencia(
            "¡Asistencia de docentes guardada correctamente!",
            "exito"
        );

    } catch (error) {

        console.error("Error al guardar asistencia:", error);

        mostrarMensajeAsistencia(
            error.message || "No se pudo guardar la asistencia.",
            "error"
        );

    } finally {

        btnGuardarAsistencia.disabled = false;
        btnGuardarAsistencia.textContent = "Guardar asistencia";
    }
}

// Fecha inicial: hoy.
if (fechaAsistencia && !fechaAsistencia.value) {
    fechaAsistencia.value = obtenerFechaLocal();
}

// Cambiar fecha.
if (fechaAsistencia) {
    fechaAsistencia.addEventListener(
        "change",
        cargarAsistenciaDocentes
    );
}

// Guardar asistencia.
if (btnGuardarAsistencia) {
    btnGuardarAsistencia.addEventListener(
        "click",
        guardarAsistenciaDocentes
    );
}

// ==========================================
// 18. GESTIÓN DE ESTUDIANTES
// ==========================================

const tablaEstudiantes = document.getElementById(
    "tablaEstudiantes"
);

const buscarEstudiante = document.getElementById(
    "buscarEstudiante"
);

const cantidadEstudiantes = document.getElementById(
    "cantidadEstudiantes"
);

const mensajeEstudiantes = document.getElementById(
    "mensajeEstudiantes"
);

let estudiantesRegistrados = [];

function escaparTextoEstudiante(texto) {

    return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

// MOSTRAR ESTUDIANTES

function mostrarEstudiantes(lista) {

    if (!tablaEstudiantes) return;

    tablaEstudiantes.innerHTML = "";

    if (cantidadEstudiantes) {
        cantidadEstudiantes.textContent = lista.length;
    }

    if (lista.length === 0) {

        tablaEstudiantes.innerHTML = `
            <tr>
                <td colspan="6">
                    No se encontraron estudiantes.
                </td>
            </tr>
        `;

        return;
    }

    lista.forEach(estudiante => {

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${estudiante.id_estudiante}</td>

            <td>${escaparTextoEstudiante(estudiante.nombre)}</td>

            <td>${escaparTextoEstudiante(estudiante.apellido)}</td>

            <td>${escaparTextoEstudiante(estudiante.nombreCurso)}</td>

            <td>${escaparTextoEstudiante(estudiante.nombreSeccion)}</td>
        `;

        tablaEstudiantes.appendChild(fila);
    });
}

// CARGAR ESTUDIANTES DESDE SUPABASE

async function cargarEstudiantes() {

    if (!tablaEstudiantes) return;

    tablaEstudiantes.innerHTML = `
        <tr>
            <td colspan="5">Cargando estudiantes...</td>
        </tr>
    `;

    try {

        const [
            resultadoEstudiantes,
            resultadoSecciones,
            resultadoCursos
        ] = await Promise.all([

            supabaseClient
                .from("estudiante")
                .select(`
                    id_estudiante,
                    nombre,
                    apellido,
                    fecha_nacimiento,
                    dni,
                    id_seccion,
                    id_curso
                `)
                .order("apellido"),

            supabaseClient
                .from("seccion")
                .select("id_seccion, nombre, id_curso"),

            supabaseClient
                .from("curso")
                .select("id_curso, nombre")
        ]);

        if (resultadoEstudiantes.error) {
            throw resultadoEstudiantes.error;
        }

        if (resultadoSecciones.error) {
            throw resultadoSecciones.error;
        }

        if (resultadoCursos.error) {
            throw resultadoCursos.error;
        }

        const estudiantes = resultadoEstudiantes.data || [];
        const secciones = resultadoSecciones.data || [];
        const cursos = resultadoCursos.data || [];

        estudiantesRegistrados = estudiantes.map(estudiante => {

            const seccion = secciones.find(s =>
                Number(s.id_seccion) === Number(estudiante.id_seccion)
            );

            const idCurso = estudiante.id_curso ?? seccion?.id_curso;

            const curso = cursos.find(c =>
                Number(c.id_curso) === Number(idCurso)
            );

            return {
                ...estudiante,
                nombreCurso: curso?.nombre || "No disponible",
                nombreSeccion: seccion?.nombre || "No disponible"
            };
        });

        mostrarEstudiantes(estudiantesRegistrados);

        if (mensajeEstudiantes) {
            mensajeEstudiantes.textContent =
                "Estudiantes cargados correctamente.";
            mensajeEstudiantes.className =
                "mensaje-formulario exito";
        }

        console.log(
            "Estudiantes cargados correctamente:",
            estudiantesRegistrados
        );

    } catch (error) {

        console.error("Error al cargar estudiantes:", error);

        tablaEstudiantes.innerHTML = `
            <tr>
                <td colspan="6">
                    No se pudieron cargar los estudiantes.
                    Revisa la consola del navegador.
                </td>
            </tr>
        `;

        if (mensajeEstudiantes) {
            mensajeEstudiantes.textContent =
                "Ocurrió un error al consultar los estudiantes.";
            mensajeEstudiantes.className =
                "mensaje-formulario error";
        }
    }
}


// BUSCAR ESTUDIANTES

if (buscarEstudiante) {

    buscarEstudiante.addEventListener("input", () => {

        const busqueda = buscarEstudiante.value
            .trim()
            .toLowerCase();

        const filtrados = estudiantesRegistrados.filter(estudiante => {

            const nombreCompleto =
                `${estudiante.nombre} ${estudiante.apellido}`;

            return (
                nombreCompleto.toLowerCase().includes(busqueda) ||
                String(estudiante.dni || "")
                    .toLowerCase()
                    .includes(busqueda)
            );
        });

        mostrarEstudiantes(filtrados);
    });
}

// ==========================================
// 19. INICIAR EL PANEL
// ==========================================

await cargarEstadisticas();

await cargarEstudiantes();

await cargarDocentes();

await cargarAsistenciaEstudiantes();

const resultados = await Promise.all([
    cargarMaterias(),
    cargarCursosYAulas()
]);

await cargarAsistenciaDocentes();

const materiasCorrectas = resultados[0];
const cursosCorrectos = resultados[1];

if (cursosCorrectos) {
    crearBloqueHorario();
} else {
    mostrarMensaje(
        "No se pudieron cargar los cursos. Revisa la consola del navegador.",
        "error"
    );
}

if (!materiasCorrectas) {
    console.error("No se pudieron cargar las materias.");
}

console.log("Panel de Secretaría iniciado.");

});
