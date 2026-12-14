const resultados = [
    {
        alumno: "Juan Pérez",
        rubrica: "Página web",
        fecha: "14/12/2026",
        puntos: "23 / 25",
        calificacion: "9.2",
        contenido: "5 / 5",
        organizacion: "4 / 5",
        presentacion: "5 / 5",
        creatividad: "4 / 5",
        comentarios: "El proyecto presenta buena organización y creatividad."
    },
    {
        alumno: "Ana López",
        rubrica: "Página web",
        fecha: "14/12/2026",
        puntos: "21 / 25",
        calificacion: "8.4",
        contenido: "4 / 5",
        organizacion: "4 / 5",
        presentacion: "4 / 5",
        creatividad: "4 / 5",
        comentarios: "Buen trabajo, aunque puede mejorar la presentación."
    },
    {
        alumno: "Luis García",
        rubrica: "Proyecto Java",
        fecha: "13/12/2026",
        puntos: "18 / 20",
        calificacion: "9.0",
        contenido: "5 / 5",
        organizacion: "4 / 5",
        presentacion: "4 / 5",
        creatividad: "5 / 5",
        comentarios: "El proyecto cumple correctamente con los requisitos."
    },
    {
        alumno: "Carlos Martínez",
        rubrica: "Exposición",
        fecha: "12/12/2026",
        puntos: "13 / 25",
        calificacion: "5.2",
        contenido: "3 / 5",
        organizacion: "3 / 5",
        presentacion: "4 / 5",
        creatividad: "3 / 5",
        comentarios: "Es necesario mejorar el contenido y la organización."
    },
    {
        alumno: "María Ramírez",
        rubrica: "Página web",
        fecha: "11/12/2026",
        puntos: "24 / 25",
        calificacion: "9.6",
        contenido: "5 / 5",
        organizacion: "5 / 5",
        presentacion: "5 / 5",
        creatividad: "4 / 5",
        comentarios: "Excelente trabajo y muy buena presentación."
    }
];

const buscador = document.getElementById("buscador");
const filtroRubrica = document.getElementById("filtroRubrica");
const filtroEstado = document.getElementById("filtroEstado");
const filas = document.querySelectorAll("#tablaResultados tr");
const sinResultados = document.getElementById("sinResultados");

buscador.addEventListener("input", filtrarResultados);
filtroRubrica.addEventListener("change", filtrarResultados);
filtroEstado.addEventListener("change", filtrarResultados);

function filtrarResultados() {
    const texto = buscador.value.toLowerCase();
    const rubrica = filtroRubrica.value;
    const estado = filtroEstado.value;
    let encontrados = 0;

    filas.forEach(function(fila) {
        const nombre = fila.querySelector(".alumno span").textContent.toLowerCase();
        const filaRubrica = fila.dataset.rubrica;
        const filaEstado = fila.dataset.estado;

        const coincideNombre = nombre.includes(texto);
        const coincideRubrica = rubrica === "todas" || filaRubrica === rubrica;
        const coincideEstado = estado === "todos" || filaEstado === estado;

        if (coincideNombre && coincideRubrica && coincideEstado) {
            fila.style.display = "";
            encontrados++;
        } else {
            fila.style.display = "none";
        }
    });

    sinResultados.style.display = encontrados === 0 ? "block" : "none";
}

function verResultado(indice) {
    const resultado = resultados[indice];

    document.getElementById("modalAlumno").textContent = resultado.alumno;
    document.getElementById("modalRubrica").textContent = resultado.rubrica;
    document.getElementById("modalFecha").textContent = resultado.fecha;
    document.getElementById("modalPuntos").textContent = resultado.puntos;
    document.getElementById("modalCalificacion").textContent = resultado.calificacion;
    document.getElementById("contenidoPuntos").textContent = resultado.contenido;
    document.getElementById("organizacionPuntos").textContent = resultado.organizacion;
    document.getElementById("presentacionPuntos").textContent = resultado.presentacion;
    document.getElementById("creatividadPuntos").textContent = resultado.creatividad;
    document.getElementById("modalComentarios").textContent = resultado.comentarios;

    document.getElementById("modal").classList.add("mostrar");
}

function cerrarModal() {
    document.getElementById("modal").classList.remove("mostrar");
}

document.getElementById("modal").addEventListener("click", function(evento) {
    if (evento.target === this) {
        cerrarModal();
    }
});