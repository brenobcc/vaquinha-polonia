/* Carrega o config.json e as tabelas (planilha do Google publicada em CSV ou arquivos de exemplo). */
import { normalizar } from './utils.js';

export const TABELAS = ['resumo', 'etapas', 'gastos', 'doacoes'];

export async function carregarConfig() {
  const resposta = await fetch('data/config.json', { cache: 'no-cache' });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status} ao ler data/config.json`);
  return resposta.json();
}

/** Endereço de onde a tabela vem: o link da planilha, se configurado, ou o CSV de exemplo. */
export function urlDaTabela(config, nome) {
  const link = String(config.planilha?.[nome] ?? '').trim();
  return link || `data/exemplo/${nome}.csv`;
}

export const usaDadosDeExemplo = (config) => TABELAS.some((nome) => !String(config.planilha?.[nome] ?? '').trim());

export async function carregarTabela(config, nome) {
  const resposta = await fetch(urlDaTabela(config, nome), { cache: 'no-store' });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status} ao ler a tabela "${nome}"`);
  const texto = await resposta.text();
  if (/^\s*</.test(texto)) {
    throw new Error(`A tabela "${nome}" não veio em CSV. Confira se a aba foi publicada no formato CSV.`);
  }
  return csvParaObjetos(texto);
}

/* ---------------- CSV ---------------- */

/** Lê um CSV (com suporte a aspas, vírgulas e quebras de linha dentro dos campos). */
export function lerCSV(texto) {
  const linhas = [];
  let linha = [];
  let campo = '';
  let entreAspas = false;
  const t = texto.replace(/^﻿/, '');

  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (entreAspas) {
      if (c === '"') {
        if (t[i + 1] === '"') { campo += '"'; i++; } else { entreAspas = false; }
      } else {
        campo += c;
      }
    } else if (c === '"') {
      entreAspas = true;
    } else if (c === ',') {
      linha.push(campo); campo = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      linha.push(campo); linhas.push(linha);
      linha = []; campo = '';
    } else {
      campo += c;
    }
  }
  if (campo !== '' || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas;
}

/** Transforma o CSV em objetos usando o cabeçalho (sem acentos, minúsculo, espaços viram "_"). */
export function csvParaObjetos(texto) {
  const [cabecalho, ...linhas] = lerCSV(texto);
  if (!cabecalho) return [];
  const chaves = cabecalho.map((c) => normalizar(c).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));

  return linhas
    .filter((linha) => linha.some((valor) => valor.trim() !== ''))
    .map((linha) => Object.fromEntries(chaves.map((chave, i) => [chave, (linha[i] ?? '').trim()])));
}
