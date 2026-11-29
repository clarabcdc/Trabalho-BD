import { listarFilmes } from '../services/filmesService.js';
import { listarCinemas } from '../services/cinemaService.js';
import { apiGet } from '../services/api.js';

const inputBusca = document.getElementById('busca');
const selectCinema = document.getElementById('cinema');
const cinemaBox = document.getElementById('cinema-box');
const cinemaNomeAtual = document.getElementById('cinema-nome-atual');
const botoesFiltro = document.querySelectorAll('.filtros .botao[data-tipo]');
const gridResultado = document.getElementById('resultado');

// Lê o usuário logado e verifica se é funcionário/gerente com unidade vinculada
const usuarioRaw = localStorage.getItem('bigscreen_user');
const usuario = usuarioRaw ? JSON.parse(usuarioRaw) : null;
const ehFuncionario = Boolean(
  usuario &&
    (usuario.tipo === 'funcionario' || usuario.tipo === 'gerente') &&
    usuario.id_cinema
);
const cinemaFixoFuncionario = ehFuncionario ? String(usuario.id_cinema) : '';

let todosFilmes = [];
let todasSessoes = [];

const filtrosAtivos = {
  busca: '',
  formato_exibicao: new Set(),
  classificacao: new Set(),
  cinema: cinemaFixoFuncionario,
};

function formatarClassificacaoClasse(classificacao) {
  const valor = String(classificacao || '').toLowerCase();
  if (valor.includes('livre') || valor === 'l') return 'badge-rating--livre';
  if (valor.includes('10')) return 'badge-rating--10';
  if (valor.includes('12')) return 'badge-rating--12';
  if (valor.includes('14')) return 'badge-rating--14';
  if (valor.includes('16')) return 'badge-rating--16';
  if (valor.includes('18')) return 'badge-rating--18';
  return '';
}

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
    .map((filme) => {
      const classeRating = formatarClassificacaoClasse(filme.classificacao);

      // Monta a URL já levando o cinema e o primeiro formato selecionado (se houver)
      const queryParams = new URLSearchParams({ id: filme.id_filme });
      if (filtrosAtivos.cinema) {
        queryParams.set('cinema', filtrosAtivos.cinema);
      }
      if (filtrosAtivos.formato_exibicao.size > 0) {
        const primeiroFormato = Array.from(filtrosAtivos.formato_exibicao)[0];
        queryParams.set('formato', primeiroFormato);
      }

      return `
        <a href="./filme_detalhes.html?${queryParams.toString()}" class="movie-card movie-card--catalog">
          <div class="movie-card__poster-wrapper">
            <img src="${filme.poster}" alt="${filme.titulo}" class="movie-card__poster" />
            ${
              filme.classificacao
                ? `<span class="badge-rating ${classeRating}">${filme.classificacao}</span>`
                : ''
            }
          </div>

          <div class="movie-card__body">
            <h3 class="movie-card__title">${filme.titulo}</h3>

            <div class="movie-card__meta">
              ${filme.ano ? `<span>${filme.ano}</span>` : ''}
              ${filme.ano && filme.duracao ? `<span class="meta-dot">•</span>` : ''}
              ${filme.duracao ? `<span>${filme.duracao}</span>` : ''}
            </div>

            ${
              filme.genero
                ? `<p class="movie-card__genre">${filme.genero}</p>`
                : ''
            }
          </div>
        </a>
      `;
    })
    .join('');
}

function normalizarClassificacao(valor) {
  const v = String(valor || '').trim().toUpperCase();
  if (v === 'L' || v === 'LIVRE') return 'LIVRE';
  return v.replace('+', '');
}

function filtrarFilmes() {
  const termo = filtrosAtivos.busca.trim().toLowerCase();

  const filtrados = todosFilmes.filter((filme) => {
    const passaBusca =
      !termo ||
      filme.titulo?.toLowerCase().includes(termo) ||
      filme.genero?.toLowerCase().includes(termo);

    const classifFilme = normalizarClassificacao(filme.classificacao);
    const passaClassificacao =
      filtrosAtivos.classificacao.size === 0 ||
      Array.from(filtrosAtivos.classificacao).some(
        (c) => normalizarClassificacao(c) === classifFilme
      );

    const sessoesDoFilme = todasSessoes.filter((s) => {
      const mesmoFilme = Number(s.id_filme) === Number(filme.id_filme);
      const mesmoCinema =
        !filtrosAtivos.cinema ||
        Number(s.id_cinema) === Number(filtrosAtivos.cinema);
      return mesmoFilme && mesmoCinema;
    });

    const passaCinema = !filtrosAtivos.cinema || sessoesDoFilme.length > 0;

    let passaFormato = filtrosAtivos.formato_exibicao.size === 0;
    if (!passaFormato) {
      if (sessoesDoFilme.length > 0) {
        passaFormato = sessoesDoFilme.some((s) =>
          filtrosAtivos.formato_exibicao.has(String(s.formato_sala).toUpperCase())
        );
      } else if (!filtrosAtivos.cinema && (filme.formato_exibicao || filme.formato)) {
        passaFormato = filtrosAtivos.formato_exibicao.has(
          String(filme.formato_exibicao || filme.formato).toUpperCase()
        );
      }
    }

    return passaBusca && passaClassificacao && passaCinema && passaFormato;
  });

  renderizarFilmes(filtrados);
}

function aplicarTravamentoCinemaFuncionario() {
  if (!ehFuncionario) return;

  filtrosAtivos.cinema = cinemaFixoFuncionario;
  cinemaBox?.classList.add('selecionado');

  if (selectCinema) {
    selectCinema.value = cinemaFixoFuncionario;
    selectCinema.disabled = true;
    selectCinema.title = 'Unidade vinculada ao seu perfil de atendimento';

    const opcaoUnidade = selectCinema.options[selectCinema.selectedIndex];
    if (cinemaNomeAtual) {
      cinemaNomeAtual.textContent =
        opcaoUnidade && opcaoUnidade.value === cinemaFixoFuncionario
          ? opcaoUnidade.text
          : usuario.nome_cinema || 'Unidade vinculada';
    }
  } else if (cinemaNomeAtual) {
    cinemaNomeAtual.textContent = usuario.nome_cinema || 'Unidade vinculada';
  }
}

async function preencherSelectCinemas() {
  if (!selectCinema) {
    aplicarTravamentoCinemaFuncionario();
    return;
  }

  try {
    const cinemas = await listarCinemas();

    cinemas.forEach((cinema) => {
      const option = document.createElement('option');
      option.value = String(cinema.id_cinema);
      option.textContent = cinema.nome;
      selectCinema.appendChild(option);
    });

    aplicarTravamentoCinemaFuncionario();
  } catch (erro) {
    console.error('Erro ao carregar lista de cinemas:', erro);
    aplicarTravamentoCinemaFuncionario();
  }
}

async function inicializar() {
  try {
    const [filmes, resSessoes, resSalas] = await Promise.all([
      listarFilmes(),
      apiGet('/sessao').catch(() => []),
      apiGet('/sala').catch(() => []),
      preencherSelectCinemas(),
    ]);

    todosFilmes = filmes;
    const rawSessoes = Array.isArray(resSessoes) ? resSessoes : resSessoes.sessoes || [];
    const rawSalas = Array.isArray(resSalas) ? resSalas : resSalas.salas || [];

    const mapaSalas = new Map(
      rawSalas.map((sala) => {
        if (Array.isArray(sala)) {
          return [
            Number(sala[0]),
            { id_sala: sala[0], formato_exibicao: sala[2], id_cinema: sala[3] },
          ];
        }
        return [Number(sala.id_sala), sala];
      })
    );

    todasSessoes = rawSessoes.map((sessao) => {
      const objSessao = Array.isArray(sessao)
        ? { dia: sessao[0], horario: sessao[1], id_sala: sessao[2], id_filme: sessao[3] }
        : sessao;

      const sala = mapaSalas.get(Number(objSessao.id_sala)) || {};
      return {
        ...objSessao,
        id_cinema: objSessao.id_cinema ?? sala.id_cinema,
        formato_sala:
          objSessao.formato_exibicao || sala.formato_exibicao || sala.tipo || '',
      };
    });

    // Usa filtrarFilmes() para já aplicar o filtro da unidade do funcionário na carga inicial
    filtrarFilmes();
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
  if (ehFuncionario) {
    e.target.value = cinemaFixoFuncionario;
    return;
  }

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