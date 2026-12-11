function buscarPrefijo() {
    const campo =
        document.querySelector("#busqueda") ||
        document.querySelector("#buscador") ||
        document.querySelector("#codigo") ||
        document.querySelector("#entrada") ||
        document.querySelector("input");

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

    const entrada = String(campo.value || "").trim().toLowerCase();
    const entradaSinCeros = entrada.replace(/^0+/, "");

    if (!entrada) {
        resultado.innerHTML = "";
        resultado.textContent = "Escribe un prefijo, ciudad o país para buscar.";
        return;
    }

    const encontrados = (typeof prefijos !== "undefined" ? prefijos : []).filter(lugar => {
        const codigo = String(lugar.npa || "").trim().toLowerCase();
        const codigoSinCeros = codigo.replace(/^0+/, "");
        const estado = String(lugar.state || "").toLowerCase();
        const sigla = String(lugar.state_code || "").toLowerCase();
        const ciudad = String(lugar.primary_city || "").toLowerCase();
        const ciudades = String(lugar.sample_cities || "").toLowerCase();
        const pais = String(lugar.country || "").toLowerCase();

        const coincideCodigo =
            codigo === entrada ||
            (entradaSinCeros && codigo === entradaSinCeros) ||
            (entradaSinCeros && codigoSinCeros === entradaSinCeros);

        return (
            coincideCodigo ||
            estado.includes(entrada) ||
            sigla === entrada ||
            ciudad.includes(entrada) ||
            ciudades.includes(entrada) ||
            pais.includes(entrada)
        );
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

        const codigo = document.createElement("p");
        codigo.textContent = "Prefijo: " + lugar.npa;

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
