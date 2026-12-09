/* Resumo financeiro (meta, arrecadado, restante, gasto, saldo) e contagem regressiva. */
import { formatarDataLonga, formatarMoeda, formatarPercentual, normalizar, parseData, parseValor, somar } from './utils.js';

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

let intervalo;

export function iniciarContagem(textoEmbarque) {
  const alvo = parseData(textoEmbarque);
  const legenda = document.getElementById('contagem-data');
  const campos = Object.fromEntries(
    [...document.querySelectorAll('[data-contagem]')].map((el) => [el.dataset.contagem, el])
  );

  if (!alvo) {
    legenda.textContent = 'Data de embarque a definir.';
    return;
  }
  legenda.textContent = `Embarque previsto para ${formatarDataLonga(alvo)}.`;

  const atualizar = () => {
    const ms = alvo - Date.now();
    if (ms <= 0) {
      clearInterval(intervalo);
      Object.values(campos).forEach((el) => { el.textContent = '00'; });
      legenda.textContent = 'Embarquei! Obrigado a todos que ajudaram.';
      return;
    }
    const s = Math.floor(ms / 1000);
    campos.dias.textContent = String(Math.floor(s / 86400));
    campos.horas.textContent = String(Math.floor((s % 86400) / 3600)).padStart(2, '0');
    campos.minutos.textContent = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    campos.segundos.textContent = String(s % 60).padStart(2, '0');
  };

  clearInterval(intervalo);
  atualizar();
  intervalo = setInterval(atualizar, 1000);
}
