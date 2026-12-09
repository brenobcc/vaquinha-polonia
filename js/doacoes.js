/* Lista de doações com busca, ordenação e paginação. */
import { escaparHtml, formatarData, formatarMoeda, normalizar, parseData, parseValor } from './utils.js';

const POR_PAGINA = 8;

const estado = { doacoes: [], busca: '', ordem: 'data-desc', pagina: 1 };

const tempo = (d) => d.data?.getTime() ?? 0;
const ORDENACOES = {
  'data-desc': (a, b) => tempo(b) - tempo(a),
  'data-asc': (a, b) => tempo(a) - tempo(b),
  'nome-asc': (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
  'nome-desc': (a, b) => b.nome.localeCompare(a.nome, 'pt-BR'),
  'valor-desc': (a, b) => b.valor - a.valor,
  'valor-asc': (a, b) => a.valor - b.valor
};

export function iniciarDoacoes(linhas) {
  estado.doacoes = linhas.map((l) => ({
    nome: l.nome || 'Anônimo',
    valor: parseValor(l.valor),
    data: parseData(l.data)
  }));

  const total = estado.doacoes.reduce((soma, d) => soma + d.valor, 0);
  const n = estado.doacoes.length;
  document.getElementById('doacoes-resumo').textContent = n
    ? `${n} ${n === 1 ? 'doação' : 'doações'}, somando ${formatarMoeda(total)}. Muito obrigado!`
    : '';

  document.getElementById('busca-doacoes').addEventListener('input', (e) => {
    estado.busca = normalizar(e.target.value);
    estado.pagina = 1;
    renderizar();
  });
  document.getElementById('ordem-doacoes').addEventListener('change', (e) => {
    estado.ordem = e.target.value;
    estado.pagina = 1;
    renderizar();
  });
  document.getElementById('paginacao').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-pagina]');
    if (!botao) return;
    estado.pagina = Number(botao.dataset.pagina);
    renderizar();
  });

  renderizar();
}

function renderizar() {
  const lista = document.getElementById('lista-doacoes');
  const filtradas = estado.doacoes
    .filter((d) => !estado.busca || normalizar(d.nome).includes(estado.busca))
    .sort(ORDENACOES[estado.ordem]);

  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  estado.pagina = Math.min(Math.max(estado.pagina, 1), paginas);
  const inicio = (estado.pagina - 1) * POR_PAGINA;
  const visiveis = filtradas.slice(inicio, inicio + POR_PAGINA);

  if (!visiveis.length) {
    const mensagem = estado.doacoes.length ? 'Nenhuma doação encontrada.' : 'Ainda não há doações. Seja a primeira pessoa a apoiar!';
    lista.innerHTML = `<li class="list-group-item small text-secondary">${mensagem}</li>`;
  } else {
    lista.innerHTML = visiveis.map((d) => `
      <li class="list-group-item d-flex justify-content-between align-items-center gap-3">
        <div class="doacao-nome">
          <span class="d-block text-break">${escaparHtml(d.nome)}</span>
          <span class="small text-secondary">${formatarData(d.data)}</span>
        </div>
        <span class="fw-semibold valor">${formatarMoeda(d.valor)}</span>
      </li>`).join('');
  }

  renderizarPaginacao(paginas);
}

function renderizarPaginacao(paginas) {
  const paginacao = document.getElementById('paginacao');
  if (paginas <= 1) {
    paginacao.innerHTML = '';
    return;
  }

  const item = (pagina, texto, { ativo = false, desativado = false, rotulo = '' } = {}) => `
    <li class="page-item${ativo ? ' active' : ''}${desativado ? ' disabled' : ''}">
      <button class="page-link" type="button" data-pagina="${pagina}"${desativado ? ' disabled' : ''}${ativo ? ' aria-current="page"' : ''}${rotulo ? ` aria-label="${rotulo}"` : ''}>${texto}</button>
    </li>`;

  let html = item(estado.pagina - 1, '&laquo;', { desativado: estado.pagina === 1, rotulo: 'Página anterior' });
  for (let p = 1; p <= paginas; p++) html += item(p, p, { ativo: p === estado.pagina });
  html += item(estado.pagina + 1, '&raquo;', { desativado: estado.pagina === paginas, rotulo: 'Próxima página' });
  paginacao.innerHTML = html;
}
