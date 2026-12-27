/* Resumo financeiro (meta, arrecadado, restante e saldo) e dias até o embarque. */
import { formatarDataNumerica, formatarMoeda, formatarPercentual, normalizar, parseData, parseValor, somar } from './utils.js';

/** A aba "resumo" é uma lista chave/valor; vira um objeto { meta: '...', embarque: '...' }. */
export function lerResumo(linhas) {
  return Object.fromEntries(linhas.map((l) => [normalizar(l.chave), l.valor ?? '']));
}

export function calcularTotais({ doacoes, gastos, resumo }) {
  const arrecadado = somar(doacoes, 'valor');
  const orcamento = somar(gastos, 'previsto');
  const gasto = somar(gastos, 'pago');
  const metaInformada = parseValor(resumo.meta);
  const meta = metaInformada > 0 ? metaInformada : orcamento;

  return {
    arrecadado,
    meta,
    orcamento,
    gasto,
    restante: Math.max(meta - arrecadado, 0),
    saldo: arrecadado - gasto,
    percentual: meta > 0 ? (arrecadado / meta) * 100 : 0,
    quantidade: doacoes.length
  };
}

export function renderizarPainel(totais) {
  const textos = {
    arrecadado: formatarMoeda(totais.arrecadado),
    meta: formatarMoeda(totais.meta),
    restante: formatarMoeda(totais.restante),
    gasto: formatarMoeda(totais.gasto),
    saldo: formatarMoeda(totais.saldo),
    percentual: formatarPercentual(totais.percentual),
    quantidade: String(totais.quantidade)
  };

  document.querySelectorAll('[data-resumo]').forEach((el) => {
    const campo = el.dataset.resumo;
    if (campo === 'barra') {
      const largura = Math.min(totais.percentual, 100);
      requestAnimationFrame(() => { el.style.width = `${largura}%`; });
      el.parentElement.setAttribute('aria-valuenow', String(Math.round(largura)));
    } else if (campo in textos) {
      el.textContent = textos[campo];
    }
  });
}

/** Linha do embarque: com uma data, conta os dias; com um texto, mostra o texto. */
export function iniciarContagem(textoEmbarque) {
  const linha = document.getElementById('contagem');
  const embarque = parseData(textoEmbarque);
  if (!embarque) {
    linha.textContent = String(textoEmbarque ?? '').trim();
    linha.hidden = !linha.textContent;
    return;
  }

  const hoje = new Date();
  const diaDoEmbarque = new Date(embarque.getFullYear(), embarque.getMonth(), embarque.getDate());
  const diaDeHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const dias = Math.round((diaDoEmbarque - diaDeHoje) / 86400000);
  const data = formatarDataNumerica(embarque);

  if (dias > 1) linha.textContent = `Faltam ${dias} dias para o embarque (${data}).`;
  else if (dias === 1) linha.textContent = `O embarque é amanhã (${data}).`;
  else if (dias === 0) linha.textContent = `O embarque é hoje (${data}).`;
  else linha.textContent = `Embarque em ${data}.`;
}
