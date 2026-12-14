const formulario = document.getElementById("formularioAlumno");
const tabla = document.getElementById("tablaAlumnos");
const totalAlumnos = document.getElementById("totalAlumnos");
const promedioActual = document.getElementById("promedioActual");
const buscador = document.getElementById("buscador");
const sinAlumnos = document.getElementById("sinAlumnos");

let alumnos = [];

formulario.addEventListener("submit", function(evento) {
    evento.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const apellidos = document.getElementById("apellidos").value.trim();
    const calificacion = parseFloat(document.getElementById("calificacion").value);

    if (nombre === "" || apellidos === "" || isNaN(calificacion)) {
        return;
    }

    alumnos.push({
        nombre: nombre,
        apellidos: apellidos,
        calificacion: calificacion
    });

    formulario.reset();
    mostrarAlumnos();
    actualizarPromedio();
});

buscador.addEventListener("input", function() {
    mostrarAlumnos(buscador.value.toLowerCase());
});

function mostrarAlumnos(busqueda = "") {
    tabla.innerHTML = "";

    const alumnosFiltrados = alumnos.filter(function(alumno) {
        const nombreCompleto = (alumno.nombre + " " + alumno.apellidos).toLowerCase();
        return nombreCompleto.includes(busqueda);
    });

    alumnosFiltrados.forEach(function(alumno) {
        const indice = alumnos.indexOf(alumno);
        const fila = document.createElement("tr");
        const estado = alumno.calificacion >= 6 ? "Aprobado" : "Reprobado";
        const claseEstado = alumno.calificacion >= 6 ? "aprobado" : "reprobado";

        fila.innerHTML = `
            <td>${indice + 1}</td>
            <td>${alumno.nombre}</td>
            <td>${alumno.apellidos}</td>
            <td class="calificacion">${alumno.calificacion.toFixed(1)}</td>
            <td><span class="estado ${claseEstado}">${estado}</span></td>
            <td>
                <button class="btn-eliminar" onclick="eliminarAlumno(${indice})">
                    Eliminar
                </button>
            </td>
        `;

        tabla.appendChild(fila);
    });

    sinAlumnos.style.display = alumnosFiltrados.length === 0 ? "block" : "none";
}

function actualizarPromedio() {
    totalAlumnos.textContent = alumnos.length;

    if (alumnos.length === 0) {
        promedioActual.textContent = "0.0";
        return;
    }

    let suma = 0;

    alumnos.forEach(function(alumno) {
        suma += alumno.calificacion;
    });

    const promedio = suma / alumnos.length;
    promedioActual.textContent = promedio.toFixed(1);
}

function eliminarAlumno(indice) {
    alumnos.splice(indice, 1);
    mostrarAlumnos(buscador.value.toLowerCase());
    actualizarPromedio();
}

mostrarAlumnos();
actualizarPromedio();