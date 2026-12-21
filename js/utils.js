/* Funções de formatação e leitura de valores usadas em todo o site. */

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const percentual = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const dataCurta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
const dataNumerica = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export const formatarMoeda = (valor) => moeda.format(valor || 0);
export const formatarPercentual = (valor) => `${percentual.format(valor || 0)}%`;
export const formatarData = (data) => (data ? dataCurta.format(data) : '—');
export const formatarDataNumerica = (data) => (data ? dataNumerica.format(data) : '');

/**
 * Converte textos como "1.234,56", "R$ 1.234,56", "1234.56" ou "1,234.56" em número.
 * A planilha do Google publica os números no formato do idioma dela, por isso aceitamos os dois.
 */
export function parseValor(texto) {
  if (typeof texto === 'number') return texto;
  let s = String(texto ?? '').replace(/[^\d,.-]/g, '');
  if (!s) return 0;

  const virgula = s.lastIndexOf(',');
  const ponto = s.lastIndexOf('.');

  if (virgula > -1 && ponto > -1) {
    const decimal = virgula > ponto ? ',' : '.';
    const milhar = decimal === ',' ? '.' : ',';
    s = s.split(milhar).join('').replace(decimal, '.');
  } else if (virgula > -1) {
    s = s.split(',').length > 2 ? s.replace(/,/g, '') : s.replace(',', '.');
  } else if (ponto > -1 && (s.split('.').length > 2 || /^-?\d{1,3}\.\d{3}$/.test(s))) {
    s = s.replace(/\./g, '');
  }

  const numero = Number(s);
  return Number.isFinite(numero) ? numero : 0;
}

/** Aceita "2026-11-20", "20/11/2026" e, opcionalmente, um horário "08:00" no fim. */
export function parseData(texto) {
  const s = String(texto ?? '').trim();
  if (!s) return null;

  const hora = s.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*$/);
  const [h, min, seg] = hora ? [Number(hora[1]), Number(hora[2]), Number(hora[3] || 0)] : [12, 0, 0];

  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), h, min, seg);

  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), h, min, seg);

  return null;
}

/** Minúsculas e sem acentos, para comparar textos. */
export function normalizar(texto) {
  return String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export function escaparHtml(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export const somar = (lista, campo) => lista.reduce((total, item) => total + parseValor(item[campo]), 0);

/** Mostra uma mensagem de erro dentro de um elemento. */
export function mostrarErro(elemento, mensagem = 'Não foi possível carregar estes dados agora. Tente recarregar a página.') {
  if (!elemento) return;
  elemento.innerHTML = `<div class="alert alert-warning small mb-0">${escaparHtml(mensagem)}</div>`;
}
