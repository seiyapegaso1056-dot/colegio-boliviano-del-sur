
// ======================================
// COLEGIO BOLIVIANO DEL SUR
// ======================================

// Reemplaza estos valores con los de tu proyecto
const SUPABASE_URL = "https://nquslndfpjxbqbsrjvjp.supabase.co";
const SUPABASE_KEY = "sb_publishable_2LzbjDDkaBF3YGu5qDJbBA_xpdCDcqW";

// Crear la conexión
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// Permitir que login.js utilice la conexión
window.supabaseClient = supabaseClient;

// ======================================
// PRUEBA DE CONEXION CON SUPABASE
// ======================================

async function probarConexion() {

    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        console.error("Error de conexión:", error.message);
    } else {
        console.log("¡Conexión con Supabase exitosa!");
        console.log("Cliente Supabase preparado correctamente.");
    }
}