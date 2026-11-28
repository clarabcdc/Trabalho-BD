import { apiGet } from './api.js';

export async function listarFilmes() {
  const resposta = await apiGet('/filmes');
  const filmes = Array.isArray(resposta) ? resposta : resposta.filmes || [];

  return filmes.map((filme) => ({
    ...filme,
    poster: filme.poster || '/frontend/assets/img/posters/placeholder.jpg',
  }));
}