let criterios = 4;
let niveles = 4;
function generarRubrica() {
    criterios = parseInt(
        document.getElementById("cantidadCriterios").value
    );
    niveles = parseInt(
        document.getElementById("cantidadNiveles").value
    );
    if (criterios < 1) {
        criterios = 1;
    }
    if (niveles < 1) {
        niveles = 1;
    }
    if (criterios > 20) {
        criterios = 20;
    }
    if (niveles > 8) {
        niveles = 8;
    }
    document.getElementById("cantidadCriterios").value = criterios;
    document.getElementById("cantidadNiveles").value = niveles;
    crearNiveles();
    crearTabla();
}
function crearNiveles() {
    const contenedor =
        document.getElementById("niveles");
    contenedor.innerHTML = "";
    const nombres = [
        "Excelente",
        "Bueno",
        "Regular",
        "Insuficiente",
        "Básico",
        "En proceso",
        "Principiante",
        "No logrado"
    ];
    for (let i = 0; i < niveles; i++) {
        const div =
            document.createElement("div");
        div.className = "nivel";
        let nombre =
            nombres[i] ||
            "Nivel " + (i + 1);
        div.innerHTML = `
            <label>
                Nivel ${i + 1}
            </label>
            <input
                type="text"
                class="nombre-nivel"
                value="${nombre}"
                data-nivel="${i}"
            >
            <label style="margin-top:10px;">
                Puntos
            </label>
            <input
                type="number"
                class="puntos-nivel"
                value="${niveles - i}"
                min="0"
                data-puntos="${i}"
            >
        `;
        contenedor.appendChild(div);
    }
}
function crearTabla() {
    const encabezado =
        document.getElementById("encabezadoTabla");
    const cuerpo =
        document.getElementById("cuerpoTabla");
    encabezado.innerHTML = "";
    cuerpo.innerHTML = "";
    const thCriterio =
        document.createElement("th");
    thCriterio.textContent =
        "Criterio";
    encabezado.appendChild(thCriterio);
    for (let i = 0; i < niveles; i++) {
        const th =
            document.createElement("th");
        const nombre =
            document.createElement("input");
        nombre.type = "text";
        nombre.className =
            "entrada-tabla";
        nombre.value =
            obtenerNombreNivel(i);
        nombre.dataset.nivel = i;
        th.appendChild(nombre);
        encabezado.appendChild(th);
    }
    const thEliminar =
        document.createElement("th");
    thEliminar.textContent = "Acciones";
    encabezado.appendChild(thEliminar);
    for (let i = 0; i < criterios; i++) {
        crearFila(i);
    }
    actualizarPuntos();
}
function obtenerNombreNivel(indice) {
    const nombres =
        document.querySelectorAll(
            ".nombre-nivel"
        );
    if (nombres[indice]) {
        return nombres[indice].value;
    }
    return "Nivel " + (indice + 1);
}
function crearFila(numero) {
    const cuerpo =
        document.getElementById("cuerpoTabla");
    const fila =
        document.createElement("tr");
    const tdCriterio =
        document.createElement("td");
    const inputCriterio =
        document.createElement("input");
    inputCriterio.type = "text";
    inputCriterio.className =
        "entrada-tabla criterio";
    inputCriterio.placeholder =
        "Escribe el criterio";
    inputCriterio.value =
        "Criterio " + (numero + 1);
    tdCriterio.appendChild(
        inputCriterio
    );
    fila.appendChild(tdCriterio);
    for (let i = 0; i < niveles; i++) {
        const td =
            document.createElement("td");
        const textarea =
            document.createElement("textarea");
        textarea.className =
            "entrada-tabla";
        textarea.placeholder =
            "Describe el desempeño...";
        td.appendChild(textarea);
        fila.appendChild(td);
    }
    const tdEliminar =
        document.createElement("td");
    const boton =
        document.createElement("button");
    boton.className =
        "btn-eliminar";
    boton.textContent =
        "🗑";
    boton.title =
        "Eliminar criterio";
    boton.onclick = function() {
        fila.remove();
        actualizarPuntos();
    };
    tdEliminar.appendChild(boton);
    fila.appendChild(tdEliminar);
    cuerpo.appendChild(fila);
}
function agregarCriterio() {
    const filas =
        document.querySelectorAll(
            "#cuerpoTabla tr"
        );
    crearFila(filas.length);
    actualizarPuntos();
}
function actualizarPuntos() {
    const inputs =
        document.querySelectorAll(
            ".puntos-nivel"
        );
    let maximo = 0;
    inputs.forEach(function(input) {
        const valor =
            parseInt(input.value) || 0;
        if (valor > maximo) {

            maximo = valor;
        }
    });
    const filas =
        document.querySelectorAll(
            "#cuerpoTabla tr"
        );
    const total =
        maximo * filas.length;

    document.getElementById(
        "puntosTotales"
    ).textContent = total;
}
function limpiarRubrica() {
    const confirmar =
        confirm(
            "¿Seguro que quieres limpiar la rúbrica?"
        );
    if (!confirmar) {
        return;
    }
    document.getElementById("titulo").value = "";
    document.getElementById("descripcion").value = "";
    document.getElementById("materia").value = "";
    document.getElementById(
        "cantidadCriterios"
    ).value = 4;
    document.getElementById(
        "cantidadNiveles"
    ).value = 4;
    criterios = 4;
    niveles = 4;
    crearNiveles();
    crearTabla();
}
function guardarRubrica() {
    const titulo =
        document.getElementById("titulo").value;
    if (titulo.trim() === "") {
        alert(
            "Primero escribe un título para la rúbrica."
        );
        return;
    }
    alert(
        "La rúbrica '" +
        titulo +
        "' se ha guardado correctamente."
    );
}
window.onload = function() {
    generarRubrica();
};