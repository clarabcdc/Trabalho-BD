
export const API_BASE_URL = 'http://127.0.0.1:8000'; 

export async function apiGet(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);
  
  if (!response.ok) {
    throw new Error(`Erro na requisição (${response.status}): ${endpoint}`);
  }
  
  return response.json();
}


export async function apiSend(method, endpoint, body) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let dados = null;
  try { dados = await response.json(); } catch (_) {}

  if (!response.ok) {
    throw new Error(typeof dados === 'string' ? dados : `Erro na requisição (${response.status})`);
  }
  return dados;
}

export const apiPost = (endpoint, body) => apiSend('POST', endpoint, body);
export const apiPut = (endpoint, body) => apiSend('PUT', endpoint, body);