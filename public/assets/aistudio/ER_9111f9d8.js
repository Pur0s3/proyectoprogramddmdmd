const radios = document.querySelectorAll('.opcion input[type="radio"]');
const totalElemento = document.getElementById("total");
const resultadoElemento = document.getElementById("resultado");
const progreso = document.getElementById("progreso");
const maximo = 20;

radios.forEach(function(radio) {
    radio.addEventListener("change", function() {
        calcularTotal();
    });
});

function calcularTotal() {
    let total = 0;

    radios.forEach(function(radio) {
        if (radio.checked) {
            total += parseInt(radio.value);
        }
    });

    totalElemento.textContent = total;
    resultadoElemento.textContent = total;
    progreso.style.width = (total / maximo) * 100 + "%";
}

function limpiarEvaluacion() {
    radios.forEach(function(radio) {
        radio.checked = false;
    });

    calcularTotal();
}

function finalizarEvaluacion() {
    const alumno = document.getElementById("alumno").value.trim();

    if (alumno === "") {
        alert("Escribe el nombre del alumno antes de guardar la evaluación.");
        return;
    }

    const total = document.getElementById("total").textContent;

    alert(
        "Evaluación guardada.\n\n" +
        "Alumno: " + alumno +
        "\nPuntuación: " + total + " / " + maximo
    );
}

calcularTotal();