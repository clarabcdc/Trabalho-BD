import { listarFilmes } from '../services/filmesService.js';
import { listarCinemas } from '../services/cinemaService.js';
import { apiGet } from '../services/api.js';

const inputBusca = document.getElementById('busca');
const selectCinema = document.getElementById('cinema');
const cinemaBox = document.getElementById('cinema-box');
const cinemaNomeAtual = document.getElementById('cinema-nome-atual');
const botoesFiltro = document.querySelectorAll('.filtros .botao[data-tipo]');
const gridResultado = document.getElementById('resultado');

let todosFilmes = [];
let todasSessoes = [];

const filtrosAtivos = {
  busca: '',
  formato_exibicao: new Set(),
  classificacao: new Set(),
  cinema: '',
};

function renderizarFilmes(lista) {
  if (!gridResultado) return;

  if (lista.length === 0) {
    gridResultado.innerHTML = `
      <p class="text-muted" style="grid-column: 1 / -1; text-align: center; padding: 2rem 0;">
        Nenhum filme encontrado com os filtros selecionados.
      </p>
    `;
    return;
  }

  gridResultado.innerHTML = lista
    .map(
      (filme) => `
      <a href="./filme_detalhes.html?id=${filme.id_filme}" class="movie-card">
        <img src="${filme.poster}" alt="${filme.titulo}" class="movie-card__poster" />
        <h3 class="movie-card__title">${filme.titulo}</h3>
      </a>
    `
    )
    .join('');
}

function filtrarFilmes() {
  const termo = filtrosAtivos.busca.trim().toLowerCase();

  const filtrados = todosFilmes.filter((filme) => {
    const passaBusca =
      !termo ||
      filme.titulo?.toLowerCase().includes(termo) ||
      filme.genero?.toLowerCase().includes(termo);

    const passaClassificacao =
      filtrosAtivos.classificacao.size === 0 ||
      filtrosAtivos.classificacao.has(String(filme.classificacao));

    let passaFormato = filtrosAtivos.formato_exibicao.size === 0;
    if (!passaFormato) {
      const sessoesFilme = todasSessoes.filter((s) => s.id_filme === filme.id_filme);
      if (sessoesFilme.length > 0) {
        passaFormato = sessoesFilme.some((s) =>
          filtrosAtivos.formato_exibicao.has(
            String(s.formato_exibicao || s.formato || '').toUpperCase()
          )
        );
      } else if (filme.formato_exibicao || filme.formato) {
        passaFormato = filtrosAtivos.formato_exibicao.has(
          String(filme.formato_exibicao || filme.formato).toUpperCase()
        );
      }
    }

    let passaCinema = !filtrosAtivos.cinema;
    if (!passaCinema && todasSessoes.length > 0) {
      passaCinema = todasSessoes.some(
        (s) =>
          s.id_filme === filme.id_filme &&
          String(s.id_cinema) === String(filtrosAtivos.cinema)
      );
    }

    return passaBusca && passaClassificacao && passaFormato && passaCinema;
  });

  renderizarFilmes(filtrados);
}

async function preencherSelectCinemas() {
  if (!selectCinema) return;

  try {
    const cinemas = await listarCinemas();

    cinemas.forEach((cinema) => {
      const option = document.createElement('option');
      option.value = String(cinema.id_cinema);
      option.textContent = cinema.nome;
      selectCinema.appendChild(option);
    });
  } catch (erro) {
    console.error('Erro ao carregar lista de cinemas:', erro);
  }
}

async function inicializar() {
  try {
    // Carrega filmes, cinemas e sessões em paralelo
    const [filmes, resSessoes] = await Promise.all([
      listarFilmes(),
      apiGet('/sessoes').catch(() => []),
      preencherSelectCinemas(),
    ]);

    todosFilmes = filmes;
    todasSessoes = Array.isArray(resSessoes) ? resSessoes : resSessoes.sessoes || [];

    renderizarFilmes(todosFilmes);
  } catch (erro) {
    console.error('Erro ao inicializar catálogo:', erro);
    if (gridResultado) {
      gridResultado.innerHTML = `<p class="text-muted">Erro ao conectar com o servidor.</p>`;
    }
  }
}

// Eventos
inputBusca?.addEventListener('input', (e) => {
  filtrosAtivos.busca = e.target.value;
  filtrarFilmes();
});

botoesFiltro.forEach((btn) => {
  btn.addEventListener('click', () => {
    const tipo = btn.dataset.tipo;
    const valor = btn.dataset.valor;

    if (filtrosAtivos[tipo].has(valor)) {
      filtrosAtivos[tipo].delete(valor);
      btn.classList.remove('ativo');
      btn.textContent = `+ ${valor}`;
    } else {
      filtrosAtivos[tipo].add(valor);
      btn.classList.add('ativo');
      btn.textContent = `✓ ${valor}`;
    }

    filtrarFilmes();
  });
});

selectCinema?.addEventListener('change', (e) => {
  filtrosAtivos.cinema = e.target.value;
  const opcaoSelecionada = e.target.options[e.target.selectedIndex];

  if (filtrosAtivos.cinema) {
    cinemaBox?.classList.add('selecionado');
    if (cinemaNomeAtual) {
      cinemaNomeAtual.textContent = opcaoSelecionada.text;
    }
  } else {
    cinemaBox?.classList.remove('selecionado');
    if (cinemaNomeAtual) {
      cinemaNomeAtual.textContent = 'Todos os cinemas';
    }
  }

  filtrarFilmes();
});

inicializar();