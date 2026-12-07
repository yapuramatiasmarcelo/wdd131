const atracoes = [
    { id: "catedral", nome: "Catedral de Luz Ademicon" },
    { id: "disney", nome: "Disney Celebra e Parque de Natal da Disney" },
    { id: "palacio", nome: "Natal Bradesco Palácio Avenida - Encantares" },
    { id: "sesc", nome: "Natal no Sesc Paço da Liberdade" },
    { id: "condor", nome: "Natal Condor no Passeio Público" },
    { id: "tangua", nome: "Natal Apoteótico no Parque Tanguá" }
];

const chaveAvaliacao = "avaliacao-natal-curitiba";

function montarOpcoes(seletor) {
    const opcoes = atracoes
        .map((atracao) => `<option value="${atracao.id}">${atracao.nome}</option>`)
        .join("");
    seletor.insertAdjacentHTML("beforeend", opcoes);
}

function nomeDoEvento(id) {
    const encontrada = atracoes.find((atracao) => atracao.id === id);
    return encontrada ? encontrada.nome : "";
}

function escapar(texto) {
    return texto
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
}

function textoDasEstrelas(nota) {
    const cheias = "★".repeat(nota);
    return `${cheias} ${nota} de 5`;
}

function montarResumo(avaliacao) {
    const evento = escapar(nomeDoEvento(avaliacao.evento));
    const estrelas = textoDasEstrelas(avaliacao.nota);
    const escrita = avaliacao.escrita
        ? `<p>Avaliação escrita: ${escapar(avaliacao.escrita)}</p>`
        : "";
    const usuario = avaliacao.usuario
        ? `<p>Nome de usuário: ${escapar(avaliacao.usuario)}</p>`
        : "";
    return `<h3>${evento}</h3><p>Classificação: ${estrelas}</p>${escrita}${usuario}`;
}

function mostrarAvaliacao(avaliacao) {
    const destino = document.querySelector("#resumo-avaliacao");
    destino.innerHTML = montarResumo(avaliacao);
    destino.hidden = false;
}

function salvarAvaliacao(avaliacao) {
    localStorage.setItem(chaveAvaliacao, JSON.stringify(avaliacao));
}

function carregarAvaliacao() {
    const texto = localStorage.getItem(chaveAvaliacao);
    if (!texto) {
        return;
    }
    mostrarAvaliacao(JSON.parse(texto));
}

function aoEnviar(evento) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);
    const avaliacao = {
        evento: String(dados.get("evento")),
        nota: Number(dados.get("nota")),
        escrita: String(dados.get("avaliacao") || "").trim(),
        usuario: String(dados.get("usuario") || "").trim()
    };
    salvarAvaliacao(avaliacao);
    mostrarAvaliacao(avaliacao);
}

const seletor = document.querySelector("#evento");
const formulario = document.querySelector("#avaliacao-evento");

montarOpcoes(seletor);
formulario.addEventListener("submit", aoEnviar);
carregarAvaliacao();
