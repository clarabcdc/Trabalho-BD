import { listarFilmes } from '../services/filmesService.js';
import { listarCinemas } from '../services/cinemaService.js';
import { apiGet } from '../services/api.js';

const params = new URLSearchParams(window.location.search);
const idFilmeAtual = Number(params.get('id'));
const cinemaInicialURL = params.get('cinema') || '';
const formatoInicialURL = (params.get('formato') || '').toUpperCase();

const containerFilme = document.getElementById('filme-info');
const listaDatasEl = document.getElementById('lista-datas');
const btnPrev = document.getElementById('btn-data-prev');
const btnNext = document.getElementById('btn-data-next');
const selectCinemaDetalhe = document.getElementById('filtro-cinema-detalhe');
const selectFormatoDetalhe = document.getElementById('filtro-formato-detalhe');
const containerSessoes = document.getElementById('sessoes-container');

let sessoesDoFilme = [];
let mapaCinemas = new Map();
let mapaSalas = new Map();

let filtroCinemaAtivo = cinemaInicialURL;
let filtroFormatoAtivo = formatoInicialURL;

let dataBaseInicio = new Date();
dataBaseInicio.setHours(0, 0, 0, 0);

let dataSelecionadaISO = formatarDataISO(dataBaseInicio);

const DIAS_SEMANA = ['DOM.', 'SEG.', 'TER.', 'QUA.', 'QUI.', 'SEX.', 'SÁB.'];
const MESES_ABREV = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function formatarDataISO(dateObj) {
  const ano = dateObj.getFullYear();
  const mes = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dia = String(dateObj.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function normalizarDiaSessao(diaRaw) {
  const texto = String(diaRaw || '').trim().split('T')[0].split(' ')[0];
  if (texto.includes('/')) {
    const [d, m, a] = texto.split('/');
    return `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return texto;
}

function formatarHorario(horarioRaw) {
  const texto = String(horarioRaw || '').trim();
  return texto.length >= 5 ? texto.slice(0, 5) : texto;
}

function normalizarHorarioCompleto(horarioRaw) {
  const texto = String(horarioRaw || '').trim();
  return texto.length === 5 ? `${texto}:00` : texto;
}

/* =========================================
   1. RENDERIZA CABEÇALHO DO FILME
   ========================================= */
function renderizarHeroFilme(filme) {
  if (!filme) {
    containerFilme.innerHTML = `<p class="text-muted">Filme não encontrado.</p>`;
    return;
  }

  document.title = `Big Screen - ${filme.titulo}`;

  const submeta = [filme.ano, filme.classificacao].filter(Boolean).join(' | ');
  const detalhes = [filme.duracao, filme.genero].filter(Boolean).join(' ');

  containerFilme.innerHTML = `
    <img src="${filme.poster}" alt="${filme.titulo}" class="filme-hero__poster" />

    <div class="filme-hero__conteudo">
      <h1 class="filme-hero__titulo">${filme.titulo}</h1>
      ${submeta ? `<div class="filme-hero__submeta">${submeta}</div>` : ''}
      ${detalhes ? `<div class="filme-hero__detalhes">${detalhes}</div>` : ''}
      <p class="filme-hero__sinopse">${filme.sinopse || 'Sinopse indisponível.'}</p>
    </div>
  `;
}

/* =========================================
   2. FAIXA DE PRÓXIMAS DATAS (COM MÊS ABREVIADO)
   ========================================= */
function renderizarFaixaDatas() {
  if (!listaDatasEl) return;

  const cards = [];
  for (let i = 0; i < 7; i++) {
    const dataItem = new Date(dataBaseInicio);
    dataItem.setDate(dataBaseInicio.getDate() + i);

    const iso = formatarDataISO(dataItem);
    const diaSemana = DIAS_SEMANA[dataItem.getDay()];
    const diaNumero = dataItem.getDate();
    const mesAbrev = MESES_ABREV[dataItem.getMonth()];
    const ativo = iso === dataSelecionadaISO ? 'ativo' : '';

    cards.push(`
      <button type="button" class="data-card ${ativo}" data-iso="${iso}" role="tab" aria-selected="${Boolean(ativo)}">
        <span class="data-card__dia-semana">${diaSemana}</span>
        <span class="data-card__numero">${diaNumero}</span>
        <span class="data-card__mes">${mesAbrev}</span>
      </button>
    `);
  }

  listaDatasEl.innerHTML = cards.join('');

  listaDatasEl.querySelectorAll('.data-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      dataSelecionadaISO = btn.dataset.iso;
      renderizarFaixaDatas();
      renderizarSessoesPorCinemaESala();
    });
  });
}

/* =========================================
   3. AGRUPA SESSÕES POR CINEMA -> SALA -> HORÁRIOS
   ========================================= */
function renderizarSessoesPorCinemaESala() {
  if (!containerSessoes) return;

  const sessoesFiltradas = sessoesDoFilme.filter((s) => {
    const mesmoDia = normalizarDiaSessao(s.dia) === dataSelecionadaISO;
    if (!mesmoDia) return false;

    const sala = mapaSalas.get(Number(s.id_sala)) || {};
    const idCinemaSessao = Number(s.id_cinema ?? sala.id_cinema);
    const formatoSessao = String(
      s.formato_exibicao || sala.formato_exibicao || ''
    ).toUpperCase();

    const passaCinema =
      !filtroCinemaAtivo || idCinemaSessao === Number(filtroCinemaAtivo);
    const passaFormato =
      !filtroFormatoAtivo || formatoSessao === filtroFormatoAtivo;

    return passaCinema && passaFormato;
  });

  if (sessoesFiltradas.length === 0) {
    containerSessoes.innerHTML = `
      <div class="sessoes-vazio">
        Nenhuma sessão disponível para os filtros e data selecionados.
      </div>
    `;
    return;
  }

  const agrupadoPorCinema = new Map();

  sessoesFiltradas.forEach((sessao) => {
    const sala = mapaSalas.get(Number(sessao.id_sala)) || {
      id_sala: sessao.id_sala,
      nome: `Sala ${sessao.id_sala}`,
      formato_exibicao: '',
      id_cinema: sessao.id_cinema,
    };

    const idCinema = Number(sala.id_cinema);
    const nomeCinema =
      mapaCinemas.get(idCinema)?.nome || `Cinema ${idCinema || ''}`.trim();

    if (!agrupadoPorCinema.has(idCinema)) {
      agrupadoPorCinema.set(idCinema, {
        id_cinema: idCinema,
        nome: nomeCinema,
        salas: new Map(),
      });
    }

    const grupoCinema = agrupadoPorCinema.get(idCinema);
    const idSala = Number(sala.id_sala);

    if (!grupoCinema.salas.has(idSala)) {
      grupoCinema.salas.set(idSala, {
        id_sala: idSala,
        nomeSala: sala.nome || `Sala ${idSala}`,
        formato: sala.formato_exibicao || '',
        idioma: sala.idioma || '',
        sessoes: [],
      });
    }

    grupoCinema.salas.get(idSala).sessoes.push(sessao);
  });

  const htmlCinemas = Array.from(agrupadoPorCinema.values())
    .map((cinema) => {
      const htmlSalas = Array.from(cinema.salas.values())
        .sort((a, b) => a.id_sala - b.id_sala)
        .map((sala) => {
          const horariosOrdenados = sala.sessoes
            .sort((a, b) => formatarHorario(a.horario).localeCompare(formatarHorario(b.horario)))
            .map((s) => {
              const horaFmt = formatarHorario(s.horario);
              const queryAssentos = new URLSearchParams({
                id_filme: String(idFilmeAtual),
                id_cinema: String(cinema.id_cinema),
                id_sala: String(sala.id_sala),
                dia: normalizarDiaSessao(s.dia),
                horario: normalizarHorarioCompleto(s.horario),
              }).toString();

              return `
                <a href="./assentos.html?${queryAssentos}" class="horario-btn">
                  ${horaFmt}
                </a>
              `;
            })
            .join('');

          return `
            <div class="sala-bloco">
              <div class="sala-bloco__header">
                <span class="sala-bloco__titulo">${sala.nomeSala}</span>
                ${sala.formato ? `<span class="sala-tag">${sala.formato}</span>` : ''}
                ${sala.idioma ? `<span class="sala-tag">${sala.idioma}</span>` : ''}
              </div>
              <div class="sala-bloco__horarios">
                ${horariosOrdenados}
              </div>
            </div>
          `;
        })
        .join('');

      return `
        <article class="cinema-card">
          <h2 class="cinema-card__nome">${cinema.nome}</h2>
          ${htmlSalas}
        </article>
      `;
    })
    .join('');

  containerSessoes.innerHTML = htmlCinemas;
}

/* =========================================
   4. INICIALIZAÇÃO
   ========================================= */
async function inicializar() {
  if (!idFilmeAtual) {
    containerFilme.innerHTML = `<p class="text-muted">Filme não especificado na URL.</p>`;
    return;
  }

  try {
    const [filmes, cinemas, resSalas, resSessoes] = await Promise.all([
      listarFilmes(),
      listarCinemas(),
      apiGet('/sala').catch(() => []),
      apiGet(`/sessao?id_filme=${idFilmeAtual}`).catch(() => []),
    ]);

    const filmeAtual = filmes.find((f) => Number(f.id_filme) === idFilmeAtual);
    renderizarHeroFilme(filmeAtual);

    mapaCinemas = new Map(cinemas.map((c) => [Number(c.id_cinema), c]));
    if (selectCinemaDetalhe) {
      cinemas.forEach((cinema) => {
        const opt = document.createElement('option');
        opt.value = String(cinema.id_cinema);
        opt.textContent = cinema.nome;
        selectCinemaDetalhe.appendChild(opt);
      });
      if (filtroCinemaAtivo) {
        selectCinemaDetalhe.value = String(filtroCinemaAtivo);
      }
    }

    if (selectFormatoDetalhe && filtroFormatoAtivo) {
      selectFormatoDetalhe.value = filtroFormatoAtivo;
    }

    const rawSalas = Array.isArray(resSalas) ? resSalas : resSalas.salas || [];
    mapaSalas = new Map(
      rawSalas.map((s) => {
        if (Array.isArray(s)) {
          return [
            Number(s[0]),
            {
              id_sala: s[0],
              nome: `Sala ${s[0]}`,
              formato_exibicao: s[2] || '',
              id_cinema: s[3],
            },
          ];
        }
        return [
          Number(s.id_sala),
          {
            ...s,
            nome: s.nome || `Sala ${s.id_sala}`,
            formato_exibicao: s.formato_exibicao || s.tipo || '',
          },
        ];
      })
    );

    const rawSessoes = Array.isArray(resSessoes) ? resSessoes : resSessoes.sessoes || [];
    sessoesDoFilme = rawSessoes
      .map((s) =>
        Array.isArray(s)
          ? { dia: s[0], horario: s[1], id_sala: s[2], id_filme: s[3] }
          : s
      )
      .filter((s) => Number(s.id_filme) === idFilmeAtual);

    if (sessoesDoFilme.length > 0) {
      const datasOrdenadas = sessoesDoFilme
        .map((s) => normalizarDiaSessao(s.dia))
        .filter(Boolean)
        .sort();

      if (!datasOrdenadas.includes(dataSelecionadaISO) && datasOrdenadas[0]) {
        dataSelecionadaISO = datasOrdenadas[0];
        const [ano, mes, dia] = dataSelecionadaISO.split('-').map(Number);
        dataBaseInicio = new Date(ano, mes - 1, dia);
      }
    }

    renderizarFaixaDatas();
    renderizarSessoesPorCinemaESala();
  } catch (erro) {
    console.error('Erro ao carregar detalhes do filme:', erro);
    containerSessoes.innerHTML = `<p class="text-muted">Erro ao carregar sessões.</p>`;
  }
}

btnPrev?.addEventListener('click', () => {
  dataBaseInicio.setDate(dataBaseInicio.getDate() - 1);
  renderizarFaixaDatas();
});

btnNext?.addEventListener('click', () => {
  dataBaseInicio.setDate(dataBaseInicio.getDate() + 1);
  renderizarFaixaDatas();
});

selectCinemaDetalhe?.addEventListener('change', (e) => {
  filtroCinemaAtivo = e.target.value;
  renderizarSessoesPorCinemaESala();
});

selectFormatoDetalhe?.addEventListener('change', (e) => {
  filtroFormatoAtivo = e.target.value.toUpperCase();
  renderizarSessoesPorCinemaESala();
});

inicializar();