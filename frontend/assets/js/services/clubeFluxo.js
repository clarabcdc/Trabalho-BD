import { lerUsuarioLogado } from './clubeService.js';

const CHAVE_PLANO_PENDENTE = 'bigscreen_plano_pendente';
const CHAVE_RETORNO_ASSINATURA = 'bigscreen_retorno_assinatura';
const CHAVE_ASSINATURA_ATIVA = 'bigscreen_assinatura_ativa';

export const obterClienteLogado = lerUsuarioLogado;

export function salvarPlanoPendente(plano) {
  if (!plano) return;
  sessionStorage.setItem(CHAVE_PLANO_PENDENTE, JSON.stringify(plano));
  if (plano.id) {
    localStorage.setItem('bigscreen_plano_escolhido', plano.id);
  }
}

export function obterPlanoPendente() {
  try {
    const raw = sessionStorage.getItem(CHAVE_PLANO_PENDENTE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function limparPlanoPendente() {
  sessionStorage.removeItem(CHAVE_PLANO_PENDENTE);
  localStorage.removeItem('bigscreen_plano_escolhido');
}

export function definirRetornoAssinatura(destino) {
  sessionStorage.setItem(CHAVE_RETORNO_ASSINATURA, destino);
}

export function consumirRetornoAssinatura() {
  const destino = sessionStorage.getItem(CHAVE_RETORNO_ASSINATURA);
  if (destino) {
    sessionStorage.removeItem(CHAVE_RETORNO_ASSINATURA);
  }
  return destino;
}

export function salvarAssinaturaAtiva(assinatura) {
  if (!assinatura) return;
  localStorage.setItem(CHAVE_ASSINATURA_ATIVA, JSON.stringify(assinatura));
}

export function obterAssinaturaAtiva() {
  try {
    const raw = localStorage.getItem(CHAVE_ASSINATURA_ATIVA);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function limparAssinaturaAtiva() {
  localStorage.removeItem(CHAVE_ASSINATURA_ATIVA);
}
