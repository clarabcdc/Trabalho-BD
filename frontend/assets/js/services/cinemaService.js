import { apiGet } from './api.js';

export async function listarCinemas() {
  const resposta = await apiGet('/cinema');
  const lista = Array.isArray(resposta) ? resposta : resposta.cinemas || [];

  return lista.map((item) => {
    if (Array.isArray(item)) {
      return { id_cinema: item[0], nome: item[1] };
    }
    return {
      id_cinema: item.id_cinema ?? item.id,
      nome: item.nome || item.localizacao || `Cinema ${item.id_cinema}`,
    };
  });
}