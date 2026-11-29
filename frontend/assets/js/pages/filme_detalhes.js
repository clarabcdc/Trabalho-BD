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

// Faixa estática permitida: 28/11/2026 até 04/12/2026
const DATA_INICIO_ISO = '2026-11-28';
const DATA_FIM_ISO = '2026-12-04';

const DIAS_SEMANA = ['DOM.', 'SEG.', 'TER.', 'QUA.', 'QUI.', 'SEX.', 'SÁB.'];
const MESES_ABREV = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function parseISO(isoStr) {
  const [ano, mes, dia] = String(isoStr).split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

function formatarDataISO(dateObj) {
  const ano = dateObj.getFullYear();
  const mes = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dia = String(dateObj.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function gerarDatasPermitidas() {
  const datas = [];
  const atual = parseISO(DATA_INICIO_ISO);
  const limite = parseISO(DATA_FIM_ISO);

  while (atual <= limite) {
    datas.push(formatarDataISO(atual));
    atual.setDate(atual.getDate() + 1);
  }
  return datas;
}

const DATAS_PERMITIDAS = gerarDatasPermitidas();
let dataSelecionadaISO = DATA_INICIO_ISO;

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
   2. FAIXA ESTÁTICA DE DATAS (28/11 A 04/12)
   ========================================= */
function atualizarEstadoBotoesNav() {
  const idxAtual = DATAS_PERMITIDAS.indexOf(dataSelecionadaISO);
  const noInicio = idxAtual <= 0;
  const noFim = idxAtual === -1 || idxAtual >= DATAS_PERMITIDAS.length - 1;

  if (btnPrev) {
    btnPrev.disabled = noInicio;
    btnPrev.style.opacity = noInicio ? '0.35' : '1';
    btnPrev.style.pointerEvents = noInicio ? 'none' : 'auto';
  }

  if (btnNext) {
    btnNext.disabled = noFim;
    btnNext.style.opacity = noFim ? '0.35' : '1';
    btnNext.style.pointerEvents = noFim ? 'none' : 'auto';
  }
}

function renderizarFaixaDatas() {
  if (!listaDatasEl) return;

  if (!DATAS_PERMITIDAS.includes(dataSelecionadaISO)) {
    dataSelecionadaISO = DATA_INICIO_ISO;
  }

  const cards = DATAS_PERMITIDAS.map((iso) => {
    const dataItem = parseISO(iso);
    const diaSemana = DIAS_SEMANA[dataItem.getDay()];
    const diaNumero = dataItem.getDate();
    const mesAbrev = MESES_ABREV[dataItem.getMonth()];
    const ativo = iso === dataSelecionadaISO ? 'ativo' : '';

    return `
      <button type="button" class="data-card ${ativo}" data-iso="${iso}" role="tab" aria-selected="${Boolean(ativo)}">
        <span class="data-card__dia-semana">${diaSemana}</span>
        <span class="data-card__numero">${diaNumero}</span>
        <span class="data-card__mes">${mesAbrev}</span>
      </button>
    `;
  });

  listaDatasEl.innerHTML = cards.join('');
  atualizarEstadoBotoesNav();

  listaDatasEl.querySelectorAll('.data-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const iso = btn.dataset.iso;
      if (!DATAS_PERMITIDAS.includes(iso)) return;
      dataSelecionadaISO = iso;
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
    const diaSessao = normalizarDiaSessao(s.dia);
    const dentroDoRange = diaSessao >= DATA_INICIO_ISO && diaSessao <= DATA_FIM_ISO;
    if (!dentroDoRange || diaSessao !== dataSelecionadaISO) return false;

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

    renderizarFaixaDatas();
    renderizarSessoesPorCinemaESala();
  } catch (erro) {
    console.error('Erro ao carregar detalhes do filme:', erro);
    containerSessoes.innerHTML = `<p class="text-muted">Erro ao carregar sessões.</p>`;
  }
}

btnPrev?.addEventListener('click', () => {
  const idx = DATAS_PERMITIDAS.indexOf(dataSelecionadaISO);
  if (idx > 0) {
    dataSelecionadaISO = DATAS_PERMITIDAS[idx - 1];
    renderizarFaixaDatas();
    renderizarSessoesPorCinemaESala();
  }
});

btnNext?.addEventListener('click', () => {
  const idx = DATAS_PERMITIDAS.indexOf(dataSelecionadaISO);
  if (idx !== -1 && idx < DATAS_PERMITIDAS.length - 1) {
    dataSelecionadaISO = DATAS_PERMITIDAS[idx + 1];
    renderizarFaixaDatas();
    renderizarSessoesPorCinemaESala();
  }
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