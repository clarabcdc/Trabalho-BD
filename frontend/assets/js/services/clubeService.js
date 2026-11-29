import { API_BASE_URL } from './api.js';

async function requisicao(endpoint, opcoes = {}) {
  const resposta = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opcoes,
  });

  let corpo = null;
  try {
    corpo = await resposta.json();
  } catch {
    // resposta sem corpo JSON
  }

  if (!resposta.ok) {
    throw new Error(typeof corpo === 'string' ? corpo : `Erro ${resposta.status}`);
  }
  return corpo;
}

// O backend pode devolver cada linha como objeto ou como lista de valores
function comoObjeto(linha, colunas) {
  if (!Array.isArray(linha)) return linha;
  return Object.fromEntries(colunas.map((coluna, i) => [coluna, linha[i]]));
}

/* ---------- Chamadas à API ---------- */

export async function listarClubes() {
  const dados = await requisicao('/clube');
  return dados.map((linha) => comoObjeto(linha, ['cod', 'tipo']));
}

export async function listarMensalidades() {
  const dados = await requisicao('/clube/mensalidade');
  return dados.map((linha) => comoObjeto(linha, ['cod_clube', 'mes', 'ano', 'valor']));
}

export async function buscarClientePorEmail(email) {
  const dados = await requisicao(`/cliente?email=${encodeURIComponent(email)}`);
  // confere o e-mail para nunca cobrar em nome de outra pessoa
  return dados.find((c) => String(c.email).toLowerCase() === String(email).toLowerCase()) || null;
}

// Cria o Pedido + Pagamento da mensalidade e ativa a assinatura (uma transação no backend)
export function pagarAssinatura(cpf, codClube, forma) {
  return requisicao('/cliente/assinatura', {
    method: 'POST',
    body: JSON.stringify({ cpf, cod_clube: codClube, forma }),
  });
}

export function cancelarAssinatura(cpf) {
  return requisicao('/cliente/cancelar', {
    method: 'PUT',
    body: JSON.stringify({ cpf }),
  });
}

/* ---------- Funções de apoio compartilhadas pelas páginas ---------- */

// Mensalidade do mês atual; se não houver, a mais recente cadastrada
export function mensalidadeDoClube(mensalidades, cod) {
  const hoje = new Date();
  const doClube = mensalidades.filter((m) => Number(m.cod_clube) === Number(cod));
  if (doClube.length === 0) return null;

  const atual = doClube.find(
    (m) => Number(m.mes) === hoje.getMonth() + 1 && Number(m.ano) === hoje.getFullYear()
  );
  if (atual) return atual;

  return doClube.reduce((a, b) =>
    Number(b.ano) * 12 + Number(b.mes) > Number(a.ano) * 12 + Number(a.mes) ? b : a
  );
}

export function formatarPreco(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function lerUsuarioLogado() {
  try {
    return JSON.parse(localStorage.getItem('bigscreen_user'));
  } catch {
    return null;
  }
}

export function escaparHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}
