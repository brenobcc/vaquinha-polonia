/* Lista de doações com ordenação e paginação. Os nomes aparecem só com a inicial de cada palavra. */
import { escaparHtml, formatarData, formatarMoeda, normalizar, parseData, parseValor } from './utils.js';

/** "Breno Carvalho" vira "B**** C*******". Nome vazio aparece como "Anônimo". */
export function mascararNome(nome) {
  const limpo = String(nome ?? '').trim();
  if (!limpo || normalizar(limpo) === 'anonimo') return 'Anônimo';
  return limpo
    .split(/\s+/)
    .map((palavra) => palavra.charAt(0).toUpperCase() + '*'.repeat(palavra.length - 1))
    .join(' ');
}

const POR_PAGINA = 8;

const estado = { doacoes: [], ordem: 'data-desc', pagina: 1 };

const tempo = (d) => d.data?.getTime() ?? 0;
const ORDENACOES = {
  'data-desc': (a, b) => tempo(b) - tempo(a),
  'valor-desc': (a, b) => b.valor - a.valor
};

export function iniciarDoacoes(linhas) {
  estado.doacoes = linhas.map((l) => ({
    nome: mascararNome(l.nome),
    valor: parseValor(l.valor),
    data: parseData(l.data)
  }));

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
  const ordenadas = [...estado.doacoes].sort(ORDENACOES[estado.ordem]);

  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  estado.pagina = Math.min(Math.max(estado.pagina, 1), paginas);
  const inicio = (estado.pagina - 1) * POR_PAGINA;
  const visiveis = ordenadas.slice(inicio, inicio + POR_PAGINA);

  if (!visiveis.length) {
    lista.innerHTML = '<li class="list-group-item small text-secondary">Nenhuma doação registrada.</li>';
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
