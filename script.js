
let prefijos = [];

async function cargarPrefijos() {
    const resultado = document.getElementById("resultado");

    try {
        resultado.textContent = "Cargando bases de datos...";

        const archivos = [
            "usa.json",
            "canada.json",
            "russia.json",
            "ukraine.json",
            "mexico.json"
        ];

        const respuestas = await Promise.all(
            archivos.map(archivo => fetch(archivo))
        );

        if (respuestas.some(respuesta => !respuesta.ok)) {
            throw new Error("No se pudieron cargar todos los archivos");
        }

        const [datosUSA, datosCanada, datosRussia, datosUkraine, datosMexico] =
            await Promise.all(respuestas.map(respuesta => respuesta.json()));

        const usa = datosUSA.rows.map(lugar => ({
            ...lugar,
            country: "Estados Unidos"
        }));

        const canada = datosCanada.rows.map(lugar => ({
            ...lugar,
            country: "Canadá"
        }));

        const russia = datosRussia.rows.map(lugar => ({
            ...lugar,
            country: "Rusia"
        }));

        const ukraine = datosUkraine.rows.map(lugar => ({
            ...lugar,
            country: "Ucrania"
        }));

        const mexico = datosMexico.rows.map(lugar => ({
            ...lugar,
            country: "México"
        }));

        prefijos = [
            ...usa,
            ...canada,
            ...russia,
            ...ukraine,
            ...mexico
        ];

        resultado.textContent =
            "¡Bases de datos cargadas! Busca un código.";

        console.log("Estados Unidos:", usa.length);
        console.log("Canadá:", canada.length);
        console.log("Rusia:", russia.length);
        console.log("Ucrania:", ukraine.length);
        console.log("México:", mexico.length);
        console.log("TOTAL:", prefijos.length);

    } catch (error) {
        resultado.textContent = "Error en la base de datos.";
        console.error(error);
    }
}

function buscarPrefijo() {
    const codigo = document.getElementById("prefix").value.trim();
    const resultado = document.getElementById("resultado");

    if (prefijos.length === 0) {
        resultado.textContent = "Las bases de datos no están cargadas.";
        return;
    }

    if (!codigo) {
        resultado.textContent = "Escribe un código.";
        return;
    }

    const encontrados = prefijos.filter(
        lugar => String(lugar.npa) === codigo
    );

    if (encontrados.length > 0) {
        resultado.innerHTML = encontrados.map(lugar => {
            const ciudades = lugar.sample_cities
                ? lugar.sample_cities.split(";").join(", ")
                : "No disponibles";

            return `
                <h2>${lugar.country}</h2>
                <h3>${lugar.state}</h3>
                <p><strong>Código:</strong> ${lugar.npa}</p>
                <p><strong>Ciudad principal:</strong> ${lugar.primary_city || "No disponible"}</p>
                <p><strong>Ciudades asociadas:</strong> ${ciudades}</p>
                <hr>
            `;
        }).join("");
    } else {
        resultado.innerHTML =
            `<h3>Prefijo no encontrado: ${codigo}</h3>`;
    }
}

window.buscarPrefijo = buscarPrefijo;

cargarPrefijos();
