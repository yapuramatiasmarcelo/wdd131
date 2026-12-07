const prefeitura = "https://www.curitiba.pr.gov.br/noticias/confira-os-destaques-da-programacao-do-natal-de-curitiba-2026/85628";
const dias = (inicio, fim) => Array.from({ length: fim - inicio + 1 }, (_, i) => inicio + i);
const eventos = [
  {
    id: "palacio", titulo: "Natal do Palácio Avenida", tipo: "Coral",
    descricao: "Coral de crianças e adolescentes nas janelas do edifício histórico.",
    datas: [11, 12, 13, 18, 19, 20], periodo: "11–13 e 18–20 dez.",
    horario: "20h15", local: "Rua XV de Novembro, Centro",
    fonte: "https://turismo.curitiba.pr.gov.br/evento/natal-do-palacio-avenida/4434"
  },
  {
    id: "largo", titulo: "O Espírito do Natal", tipo: "Teatro",
    descricao: "Dois viajantes atravessam uma aventura natalina em um palco ao ar livre.",
    datas: dias(3, 10), periodo: "3–10 dez.", horario: "19h30",
    local: "Largo da Ordem, em frente à Igreja da Ordem", fonte: prefeitura
  },
  {
    id: "bale", titulo: "O Quebra-Nozes", tipo: "Balé",
    descricao: "O balé clássico acompanha Clara e seu Quebra-Nozes nas Ruínas de São Francisco.",
    datas: dias(1, 11).filter(dia => dia !== 7), periodo: "1–11 dez., exceto dia 7",
    horario: "20h", local: "Ruínas de São Francisco", fonte: prefeitura
  },
  {
    id: "patinacao", titulo: "Estrelas da Patinação", tipo: "Patinação",
    descricao: "Espetáculo sobre rodas com coreografias, giros e saltos.",
    datas: dias(10, 13), periodo: "10–13 dez.", horario: "19h de quinta a sábado, 18h no domingo",
    local: "Praça Oswaldo Cruz, Centro", fonte: prefeitura
  },
  {
    id: "tingui", titulo: "Show de Águas no Parque Tingui", tipo: "Luzes",
    descricao: "Águas dançantes, projeções e dança no espetáculo O Natal da Natureza.",
    datas: dias(5, 30).filter(dia => ![8, 15, 24, 25].includes(dia)),
    periodo: "5–30 dez., exceto dias 8, 15, 24 e 25", horario: "20h",
    local: "Rua Melchíades Silveira do Valle, 1094",
    fonte: "https://guia.curitiba.pr.gov.br/evento/show-de-aguas-no-parque-tingui/11883"
  }
];

const chave = "natal-curitiba-2026-favoritos";
const listaAgenda = document.querySelector("#eventos");
const listaFavoritos = document.querySelector("#favoritos");
const lista = listaAgenda ?? listaFavoritos;
const resultado = document.querySelector("#resultado");
const filtros = document.querySelector("#filtros");
const dia = document.querySelector("#dia");
const tipo = document.querySelector("#tipo");
const favoritos = carregarFavoritos();

function carregarFavoritos() {
  try {
    const dados = JSON.parse(localStorage.getItem(chave) ?? "[]");
    return new Set(Array.isArray(dados) ? dados.filter(id => eventos.some(evento => evento.id === id)) : []);
  } catch {
    return new Set();
  }
}

function proximosEventos() {
  if (listaFavoritos) return eventos.filter(evento => favoritos.has(evento.id));
  const diaEscolhido = Number(dia.value.slice(-2));
  return eventos.filter(evento =>
    (!dia.value || evento.datas.includes(diaEscolhido)) &&
    (!tipo.value || evento.tipo === tipo.value)
  );
}

function criarCartao(evento) {
  const salvo = favoritos.has(evento.id);
  return `<article class="card">
    <p class="eyebrow">${evento.tipo} · Gratuito</p>
    <h2>${evento.titulo}</h2>
    <p>${evento.descricao}</p>
    <dl class="event-details">
      <div><dt>Datas</dt><dd>${evento.periodo}</dd></div>
      <div><dt>Horário</dt><dd>${evento.horario}</dd></div>
      <div><dt>Local</dt><dd>${evento.local}</dd></div>
    </dl>
    <div class="event-actions">
      <button type="button" data-evento="${evento.id}" aria-label="${salvo ? "Remover" : "Salvar"} ${evento.titulo} ${salvo ? "do" : "no"} roteiro">${salvo ? "Remover do roteiro" : "Salvar no roteiro"}</button>
      <a href="${evento.fonte}" aria-label="Fonte oficial de ${evento.titulo}">Fonte oficial</a>
    </div>
  </article>`;
}

function renderizar(aviso = "") {
  const visiveis = proximosEventos();
  lista.innerHTML = visiveis.map(criarCartao).join("");
  const vazio = listaFavoritos ? "Seu roteiro ainda está vazio." : "Nenhuma atração para esses filtros.";
  const contagem = visiveis.length === 1 ? "1 atração" : `${visiveis.length} atrações`;
  resultado.textContent = `${aviso}${visiveis.length ? contagem : vazio}`;
}

filtros?.addEventListener("submit", evento => {
  evento.preventDefault();
  renderizar();
});
filtros?.addEventListener("reset", () => requestAnimationFrame(() => renderizar()));

lista.addEventListener("click", evento => {
  const botao = evento.target.closest("button[data-evento]");
  if (!botao) return;
  const id = botao.dataset.evento;
  const indice = [...lista.querySelectorAll("button")].indexOf(botao);
  const removido = favoritos.delete(id);
  if (!removido) favoritos.add(id);
  let aviso = removido ? "Passeio removido. " : "Passeio salvo. ";
  try {
    localStorage.setItem(chave, JSON.stringify([...favoritos]));
  } catch {
    aviso = "O navegador não conseguiu guardar o roteiro para outra visita. ";
  }
  renderizar(aviso);
  const botoes = lista.querySelectorAll("button");
  const foco = listaAgenda ? lista.querySelector(`button[data-evento="${id}"]`) :
    botoes[Math.min(indice, botoes.length - 1)] ?? document.querySelector("main .button");
  foco?.focus();
});

renderizar();
