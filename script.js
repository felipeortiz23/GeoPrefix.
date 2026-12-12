// ==========================================
// GEO PREFIX FINDER
// ==========================================

let prefijos = [];

// ==========================================
// PAÍSES QUE UTILIZAN ARCHIVOS JSON
// ==========================================

const archivosPaises = [
    { archivo: "usa.json", pais: "Estados Unidos" },
    { archivo: "canada.json", pais: "Canadá" },
    { archivo: "russia.json", pais: "Rusia" },
    { archivo: "ukraine.json", pais: "Ucrania" },
    { archivo: "mexico.json", pais: "México" },
    { archivo: "brasil.json", pais: "Brasil" },
    { archivo: "francia.json", pais: "Francia" },
    { archivo: "republica_checa.json", pais: "República Checa" },
    { archivo: "bulgaria.json", pais: "Bulgaria" },
    { archivo: "croacia.json", pais: "Croacia" },
    { archivo: "alemania.json", pais: "Alemania" },
    { archivo: "grecia.json", pais: "Grecia" },
    { archivo: "hungria.json", pais: "Hungría" },
    { archivo: "irlanda.json", pais: "Irlanda" },
    { archivo: "italia.json", pais: "Italia" },
    { archivo: "holanda.json", pais: "Holanda" }
];

// ==========================================
// BRASIL: ESTADOS (PARA BUSCAR POR SIGLA)
// ==========================================

const estadosBrasil = {
    AC: "Acre",
    AL: "Alagoas",
    AP: "Amapá",
    AM: "Amazonas",
    BA: "Bahia",
    CE: "Ceará",
    DF: "Distrito Federal",
    ES: "Espírito Santo",
    GO: "Goiás",
    MA: "Maranhão",
    MT: "Mato Grosso",
    MS: "Mato Grosso do Sul",
    MG: "Minas Gerais",
    PA: "Pará",
    PB: "Paraíba",
    PR: "Paraná",
    PE: "Pernambuco",
    PI: "Piauí",
    RJ: "Rio de Janeiro",
    RN: "Rio Grande do Norte",
    RS: "Rio Grande do Sul",
    RO: "Rondônia",
    RR: "Roraima",
    SC: "Santa Catarina",
    SP: "São Paulo",
    SE: "Sergipe",
    TO: "Tocantins"
};

// ==========================================
// OBTENER PREFIJO DESDE CUALQUIER CAMPO
// ==========================================

function obtenerPrefijoRegistro(lugar) {
    if (!lugar) return "";

    return String(
        lugar.npa ??
        lugar.prefix ??
        lugar.area_code ??
        lugar.code ??
        lugar.prefijo ??
        ""
    ).trim();
}

// ==========================================
// ACTUALIZAR SELECTOR DE PAÍSES
// ==========================================

function actualizarSelectorPaises() {
    const selector = document.querySelector("#paisFiltro");
    if (!selector) return;

    const seleccionAnterior = selector.value;

    const paisesUnicos = [...new Set(prefijos.map(p => p.country).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, "es"));

    selector.innerHTML = '<option value="">Todos los países</option>';

    paisesUnicos.forEach(pais => {
        const opcion = document.createElement("option");
        opcion.value = pais;
        opcion.textContent = pais;
        selector.appendChild(opcion);
    });

    if (seleccionAnterior && paisesUnicos.includes(seleccionAnterior)) {
        selector.value = seleccionAnterior;
    }
}

// ==========================================
// CARGAR TODOS LOS PREFIJOS
// ==========================================

async function cargarPrefijos() {
    prefijos = [];

    console.log("Iniciando carga de bases de datos...");

    // ======================================
    // 1. CARGAR PAÍSES JSON
    // ======================================

    for (const item of archivosPaises) {
        try {
            const respuesta = await fetch(item.archivo);

            if (!respuesta.ok) {
                throw new Error("No se pudo cargar " + item.archivo);
            }

            const datos = await respuesta.json();
            const filas = datos.rows || [];
            const paisPorDefecto = (datos.meta && datos.meta.country) || item.pais;

            const registros = filas.map(fila => ({
                ...fila,
                npa: obtenerPrefijoRegistro(fila),
                country: fila.country || paisPorDefecto
            }));

            prefijos.push(...registros);

            console.log(paisPorDefecto + " cargado:", registros.length);
        } catch (error) {
            console.error("Error cargando " + item.pais, error);
        }
    }

    // ======================================
    // 2. JAPÓN
    // ======================================

    try {
        const respuesta = await fetch("https://api.shirugear.com/tel/v1/areas.json");

        if (!respuesta.ok) {
            throw new Error("Error en API de Japón");
        }

        const datos = await respuesta.json();
        const areas = Array.isArray(datos)
            ? datos
            : datos.data || datos.areas || [];

        const japon = areas.map(area => {
            const localidades = (area.sections || [])
                .map(seccion => seccion.name)
                .filter(Boolean);

            return {
                npa: String(area.area_code || "").trim(),
                country: "Japón",
                state: (area.prefectures || []).join(", "),
                state_code: "",
                primary_city: localidades[0] || "No disponible",
                sample_cities: localidades.join("; ")
            };
        });

        prefijos.push(...japon);

        console.log("Japón cargado:", japon.length);
    } catch (error) {
        console.error("Error cargando Japón:", error);
    }

    // ======================================
    // 3. ACTUALIZAR SELECTOR Y RESUMEN
    // ======================================

    actualizarSelectorPaises();

    console.log("TOTAL DE PREFIJOS:", prefijos.length);
    console.log("Base de datos lista.");
}

// ==========================================
// BUSCADOR
// ==========================================

function buscarPrefijo() {
    const campo =
        document.querySelector("#prefix") ||
        document.querySelector("#busqueda") ||
        document.querySelector("#buscador") ||
        document.querySelector("#codigo") ||
        document.querySelector("#entrada") ||
        document.querySelector("input");

    const selectorPais = document.querySelector("#paisFiltro");

    const resultado =
        document.querySelector("#resultado") ||
        document.querySelector("#resultados");

    if (!campo) {
        console.error("No se encontró el input de búsqueda en el HTML.");
        return;
    }

    if (!resultado) {
        console.error("No se encontró el contenedor de resultados en el HTML.");
        return;
    }

    const textoCrudo = String(campo.value || "").trim().toLowerCase();
    const paisSeleccionado = selectorPais ? selectorPais.value.trim().toLowerCase() : "";

    if (!textoCrudo && !paisSeleccionado) {
        resultado.innerHTML = "";
        resultado.textContent = "Escribe un prefijo, ciudad o país para buscar.";
        return;
    }

    const partes = textoCrudo.split(/\s+/).filter(Boolean);

    const encontrados = (typeof prefijos !== "undefined" ? prefijos : []).filter(lugar => {
        const codigo = obtenerPrefijoRegistro(lugar).toLowerCase();
        const codigoSinCeros = codigo.replace(/^0+/, "");
        const estado = String(lugar.state || "").toLowerCase();
        const sigla = String(lugar.state_code || "").toLowerCase();
        const ciudad = String(lugar.primary_city || "").toLowerCase();
        const ciudades = String(lugar.sample_cities || "").toLowerCase();
        const pais = String(lugar.country || "").toLowerCase();

        if (paisSeleccionado && pais !== paisSeleccionado) {
            return false;
        }

        if (!textoCrudo) {
            return true;
        }

        const coincideFraseCompleta = (() => {
            const entradaSinCeros = textoCrudo.replace(/^0+/, "");
            const estadoPorSigla = (estadosBrasil[textoCrudo.toUpperCase()] || "").toLowerCase();
            const coincideCodigo =
                codigo === textoCrudo ||
                (entradaSinCeros && codigo === entradaSinCeros) ||
                (entradaSinCeros && codigoSinCeros === entradaSinCeros);

            return (
                coincideCodigo ||
                estado.includes(textoCrudo) ||
                (estadoPorSigla && estado.includes(estadoPorSigla)) ||
                sigla === textoCrudo ||
                ciudad.includes(textoCrudo) ||
                ciudades.includes(textoCrudo) ||
                pais.includes(textoCrudo)
            );
        })();

        if (coincideFraseCompleta) {
            return true;
        }

        return partes.every(parte => {
            const parteSinCeros = parte.replace(/^0+/, "");
            const estadoPorSiglaParte = (estadosBrasil[parte.toUpperCase()] || "").toLowerCase();
            const coincideCodigoParte =
                codigo === parte ||
                (parteSinCeros && codigo === parteSinCeros) ||
                (parteSinCeros && codigoSinCeros === parteSinCeros);

            return (
                coincideCodigoParte ||
                estado.includes(parte) ||
                (estadoPorSiglaParte && estado.includes(estadoPorSiglaParte)) ||
                sigla === parte ||
                ciudad.includes(parte) ||
                ciudades.includes(parte) ||
                pais.includes(parte)
            );
        });
    });

    resultado.innerHTML = "";

    if (encontrados.length === 0) {
        resultado.textContent = "No se encontraron resultados.";
        console.log("Resultados encontrados:", 0);
        return;
    }

    encontrados.forEach(lugar => {
        const tarjeta = document.createElement("div");

        const titulo = document.createElement("h3");
        titulo.textContent = lugar.country || "País desconocido";

        const codigoTexto = obtenerPrefijoRegistro(lugar) || "No disponible";
        const codigo = document.createElement("p");
        codigo.textContent = "Prefijo: " + codigoTexto;

        const estado = document.createElement("p");
        estado.textContent = "Estado / región: " + (lugar.state || "No disponible");

        const ciudad = document.createElement("p");
        ciudad.textContent = "Ciudad principal: " + (lugar.primary_city || "No disponible");

        const ciudades = document.createElement("p");
        ciudades.textContent = "Ciudades: " + (lugar.sample_cities || "No disponibles");

        tarjeta.append(titulo, codigo, estado, ciudad, ciudades);
        resultado.appendChild(tarjeta);
    });

    console.log("Resultados encontrados:", encontrados.length);
}

// ==========================================
// CONECTAR BUSCADOR
// ==========================================

window.buscarPrefijo = buscarPrefijo;

// ==========================================
// INICIAR APLICACIÓN
// ==========================================

cargarPrefijos();
