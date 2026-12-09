/* Ponto de entrada: lê o config, carrega as tabelas e monta cada seção. */
import { carregarConfig, carregarTabela, usaDadosDeExemplo } from './dados.js';
import { iniciarDoacoes } from './doacoes.js';
import { renderizarEtapas } from './etapas.js';
import { renderizarGastos } from './gastos.js';
import { aplicarConfig, ativarBotoesDeCopia } from './pagina.js';
import { calcularTotais, iniciarContagem, lerResumo, renderizarPainel } from './painel.js';
import { mostrarErro } from './utils.js';

document.addEventListener('DOMContentLoaded', iniciar);

async function iniciar() {
  ativarBotoesDeCopia();
  ajustarColunaAdesiva();

  let config;
  try {
    config = await carregarConfig();
    aplicarConfig(config);
  } catch (erro) {
    console.error('[vaquinha] config', erro);
    mostrarErro(document.getElementById('etapa-atual'));
    mostrarErro(document.getElementById('lista-doacoes'));
    ['tabela-orcamento', 'tabela-contas'].forEach((id) => mostrarErro(celulaDeErro(id)));
    return;
  }

  document.getElementById('aviso-exemplo').hidden = !usaDadosDeExemplo(config);

  const [resumo, etapas, gastos, doacoes] = await Promise.allSettled(
    ['resumo', 'etapas', 'gastos', 'doacoes'].map((nome) => carregarTabela(config, nome))
  );
  [resumo, etapas, gastos, doacoes].forEach((r) => {
    if (r.status === 'rejected') console.error('[vaquinha]', r.reason);
  });

  if (etapas.status === 'fulfilled') renderizarEtapas(etapas.value);
  else mostrarErro(document.getElementById('etapa-atual'));

  if (gastos.status === 'fulfilled') renderizarGastos(gastos.value);
  else ['tabela-orcamento', 'tabela-contas'].forEach((id) => mostrarErro(celulaDeErro(id)));

  if (doacoes.status === 'fulfilled') iniciarDoacoes(doacoes.value);
  else mostrarErro(document.getElementById('lista-doacoes'));

  const dadosResumo = resumo.status === 'fulfilled' ? lerResumo(resumo.value) : {};
  iniciarContagem(dadosResumo.embarque);
  if (doacoes.status === 'fulfilled' && gastos.status === 'fulfilled') {
    renderizarPainel(calcularTotais({ doacoes: doacoes.value, gastos: gastos.value, resumo: dadosResumo }));
  }

  ajustarColunaAdesiva();
}

/** Em tabelas, a mensagem de erro precisa ficar dentro de uma célula. */
function celulaDeErro(idCorpo) {
  const corpo = document.getElementById(idCorpo);
  const colunas = corpo.closest('table').querySelectorAll('thead th').length;
  corpo.innerHTML = `<tr><td colspan="${colunas}"></td></tr>`;
  return corpo.querySelector('td');
}

/**
 * Se a coluna da esquerda for mais alta que a janela, o `top` fica negativo:
 * assim ela rola até mostrar o fim (o Pix) e só então para.
 */
function ajustarColunaAdesiva() {
  const coluna = document.querySelector('.coluna-adesiva');
  if (!coluna) return;

  const ajustar = () => {
    const margem = 16;
    const sobra = window.innerHeight - coluna.offsetHeight - margem;
    coluna.style.top = `${Math.min(margem, sobra)}px`;
  };

  if (!coluna.dataset.ajustada) {
    coluna.dataset.ajustada = 'sim';
    window.addEventListener('resize', ajustar);
  }
  ajustar();
}
