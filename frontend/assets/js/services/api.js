
export const API_BASE_URL = 'http://127.0.0.1:8000'; 

export async function apiGet(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);
  
  if (!response.ok) {
    throw new Error(`Erro na requisição (${response.status}): ${endpoint}`);
  }
  
  return response.json();
}