/* Modo noturno: usa o tema escuro do Bootstrap (data-bs-theme) e lembra a escolha no navegador.
   O tema inicial é aplicado por um script no <head> do index.html, antes de a página aparecer. */

const CHAVE = 'tema';
const preferenciaDoSistema = matchMedia('(prefers-color-scheme: dark)');

export const temaAtual = () => document.documentElement.getAttribute('data-bs-theme') || 'light';

function lerEscolhaSalva() {
  try { return localStorage.getItem(CHAVE); } catch { return null; }
}

function salvarEscolha(tema) {
  try { localStorage.setItem(CHAVE, tema); } catch { /* navegação privada: só não lembra */ }
}

function aplicarTema(tema) {
  document.documentElement.setAttribute('data-bs-theme', tema);
  atualizarBotao(tema);
  document.dispatchEvent(new CustomEvent('tema-alterado', { detail: { tema } }));
}

function atualizarBotao(tema) {
  const botao = document.getElementById('botao-tema');
  if (!botao) return;
  const noturno = tema === 'dark';
  botao.setAttribute('aria-pressed', String(noturno));
  botao.querySelector('.botao-tema-texto').textContent = noturno ? 'Modo claro' : 'Modo noturno';
  botao.setAttribute('aria-label', noturno ? 'Mudar para o modo claro' : 'Mudar para o modo noturno');
}

export function iniciarTema() {
  atualizarBotao(temaAtual());

  document.getElementById('botao-tema')?.addEventListener('click', () => {
    const novo = temaAtual() === 'dark' ? 'light' : 'dark';
    salvarEscolha(novo);
    aplicarTema(novo);
  });

  // Se a pessoa nunca escolheu, acompanha o tema do sistema quando ele muda
  preferenciaDoSistema.addEventListener('change', (e) => {
    const salvo = lerEscolhaSalva();
    if (salvo !== 'dark' && salvo !== 'light') aplicarTema(e.matches ? 'dark' : 'light');
  });
}
