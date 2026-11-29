import { apiGet, apiPost } from '../services/api.js';
import { listarFilmes } from '../services/filmesService.js';
import { listarCinemas } from '../services/cinemaService.js';

const API_URL = 'http://localhost:8000';
const usuarioLogado = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');

if (!usuarioLogado || usuarioLogado.tipo !== 'gerente') {
  window.location.href = '../../index.html';
}

const idCinemaGerente = Number(usuarioLogado.id_cinema);
let filmesCache = [];
let sessoesCache = [];
let salasUnidade = [];

function exibirFeedback(idEl, texto, tipo = 'sucesso') {
  const el = document.getElementById(idEl);
  if (!el) return;
  el.textContent = texto;
  el.className = `prog-feedback ${tipo}`;
  el.hidden = false;
}

function formatarDataBr(isoDate) {
  const [ano, mes, dia] = String(isoDate || '').split('-');
  return dia && mes && ano ? `${dia}/${mes}/${ano}` : isoDate || '--';
}

function slugificarTitulo(titulo) {
  return String(titulo || 'poster')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'poster';
}

function resolverSrcPoster(poster) {
  if (!poster) return '../../assets/img/icons/Popcorn.svg';
  if (poster.startsWith('/frontend/')) {
    return poster.replace('/frontend/', '../../');
  }
  return poster;
}

function atualizarPreviewCaminhoPoster() {
  const titulo = document.getElementById('filme-titulo')?.value || '';
  const arquivo = document.getElementById('filme-poster-arquivo')?.files?.[0];
  const previewEl = document.getElementById('preview-caminho-poster');
  if (!previewEl) return;

  const ext = arquivo?.name?.includes('.')
    ? `.${arquivo.name.split('.').pop().toLowerCase()}`
    : '.jpg';

  const slug = slugificarTitulo(titulo);
  previewEl.textContent = `Destino no banco: /frontend/assets/img/posters/${slug}${ext}`;
}

/* =========================================
   ALTERNÂNCIA DE ABAS
   ========================================= */
document.querySelectorAll('.prog-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.prog-tab').forEach((t) => t.classList.remove('ativa'));
    tab.classList.add('ativa');

    const aba = tab.dataset.aba;
    document.getElementById('painel-sessoes').hidden = aba !== 'sessoes';
    document.getElementById('painel-filmes').hidden = aba !== 'filmes';
  });
});

/* =========================================
   CARREGAMENTO E RENDERIZAÇÃO
   ========================================= */
async function carregarFilialESalas() {
  let nomeFilial = usuarioLogado.nome_cinema;
  if (!nomeFilial) {
    const cinemas = await listarCinemas().catch(() => []);
    const cinema = cinemas.find((c) => Number(c.id_cinema) === idCinemaGerente);
    nomeFilial = cinema?.nome || `Unidade #${idCinemaGerente}`;
  }
  document.getElementById('badge-filial').textContent = nomeFilial;

  const resSalas = await apiGet('/sala').catch(() => []);
  const listaSalas = Array.isArray(resSalas) ? resSalas : resSalas?.salas || [];

  salasUnidade = listaSalas
    .map((s) =>
      Array.isArray(s)
        ? { id_sala: Number(s[0]), num_assentos: s[1], formato_exibicao: s[2], id_cinema: Number(s[3]) }
        : { ...s, id_sala: Number(s.id_sala), id_cinema: Number(s.id_cinema) }
    )
    .filter((s) => s.id_cinema === idCinemaGerente);

  const selectSala = document.getElementById('sessao-sala');
  selectSala.innerHTML =
    salasUnidade.length === 0
      ? `<option value="">Nenhuma sala cadastrada nesta filial</option>`
      : salasUnidade
          .map(
            (s) =>
              `<option value="${s.id_sala}">Sala ${s.id_sala} — ${s.formato_exibicao} (${s.num_assentos} lugares)</option>`
          )
          .join('');
}

function renderizarListaFilmes(lista) {
  document.getElementById('contador-filmes').textContent = `${lista.length} ${
    lista.length === 1 ? 'filme' : 'filmes'
  }`;

  const container = document.getElementById('lista-cards-filmes');
  if (lista.length === 0) {
    container.innerHTML = `<p class="tabela-vazia">Nenhum filme encontrado.</p>`;
    return;
  }

  container.innerHTML = lista
    .map(
      (f) => `
      <article class="filme-admin-item">
        <img
          src="${resolverSrcPoster(f.poster)}"
          alt="${f.titulo}"
          class="filme-admin-item__poster"
          onerror="this.onerror=null; this.src='../../assets/img/icons/Popcorn.svg';"
        />
        <div class="filme-admin-item__info">
          <h3>${f.titulo}</h3>
          <div class="filme-admin-item__meta">
            <span>${f.genero || 'Gênero N/I'}</span>
            <span>•</span>
            <span>${f.classificacao || 'Livre'}</span>
            <span>•</span>
            <span>${f.duracao ? `${f.duracao} min` : '--'}</span>
            <span>•</span>
            <span>${f.audio || '--'} / Leg: ${f.legenda || '--'}</span>
          </div>
          <p class="filme-admin-item__sinopse">${f.sinopse || 'Sem sinopse cadastrada.'}</p>
        </div>
      </article>
    `
    )
    .join('');
}

async function carregarFilmes() {
  filmesCache = await listarFilmes().catch(() => []);

  const selectFilme = document.getElementById('sessao-filme');
  selectFilme.innerHTML =
    filmesCache.length === 0
      ? `<option value="">Nenhum filme cadastrado</option>`
      : filmesCache
          .map((f) => `<option value="${f.id_filme}">${f.titulo} (${f.audio || '2D'})</option>`)
          .join('');

  filtrarFilmes();
}

function renderizarTabelaSessoes(lista) {
  const tbody = document.getElementById('tbody-sessoes');
  document.getElementById('contador-sessoes').textContent = `${lista.length} ${
    lista.length === 1 ? 'sessão' : 'sessões'
  }`;

  if (lista.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="tabela-vazia">Nenhuma sessão encontrada.</td></tr>`;
    return;
  }

  tbody.innerHTML = lista
    .map(
      (s) => `
      <tr>
        <td><strong>${s.filmeTitulo}</strong></td>
        <td><span class="badge-sala">Sala ${s.id_sala} (${s.formato})</span></td>
        <td>${s.dataFormatada}</td>
        <td>${s.horaFormatada}</td>
      </tr>
    `
    )
    .join('');
}

async function carregarSessoes() {
  const tbody = document.getElementById('tbody-sessoes');
  try {
    const res = await apiGet('/sessao').catch(() => []);
    const rawLista = Array.isArray(res) ? res : res?.sessoes || [];
    const idsSalasDaFilial = new Set(salasUnidade.map((s) => Number(s.id_sala)));

    sessoesCache = rawLista
      .map((item) =>
        Array.isArray(item)
          ? { dia: item[0], horario: item[1], id_sala: Number(item[2]), id_filme: Number(item[3]) }
          : { ...item, id_sala: Number(item.id_sala), id_filme: Number(item.id_filme) }
      )
      .filter((s) => idsSalasDaFilial.has(s.id_sala))
      .sort((a, b) => `${b.dia} ${b.horario}`.localeCompare(`${a.dia} ${a.horario}`))
      .map((s) => {
        const filme = filmesCache.find((f) => Number(f.id_filme) === s.id_filme);
        const sala = salasUnidade.find((sl) => Number(sl.id_sala) === s.id_sala);
        return {
          ...s,
          filmeTitulo: filme?.titulo || `Filme #${s.id_filme}`,
          formato: sala?.formato_exibicao || '2D',
          dataFormatada: formatarDataBr(s.dia),
          horaFormatada: String(s.horario || '').slice(0, 5),
        };
      });

    filtrarSessoes();
  } catch (err) {
    console.error('Erro ao carregar sessões:', err);
    tbody.innerHTML = `<tr><td colspan="4" class="tabela-vazia">Erro ao carregar sessões.</td></tr>`;
  }
}

/* =========================================
   FILTROS DE PESQUISA (SESSÕES E FILMES)
   ========================================= */
function filtrarSessoes() {
  const termo = (document.getElementById('busca-sessoes')?.value || '').trim().toLowerCase();
  const filtradas = sessoesCache.filter(
    (s) =>
      !termo ||
      s.filmeTitulo.toLowerCase().includes(termo) ||
      `sala ${s.id_sala}`.includes(termo) ||
      s.formato.toLowerCase().includes(termo) ||
      s.dataFormatada.includes(termo) ||
      s.horaFormatada.includes(termo)
  );
  renderizarTabelaSessoes(filtradas);
}

function filtrarFilmes() {
  const termo = (document.getElementById('busca-filmes')?.value || '').trim().toLowerCase();
  const filtrados = filmesCache.filter(
    (f) =>
      !termo ||
      f.titulo?.toLowerCase().includes(termo) ||
      f.genero?.toLowerCase().includes(termo) ||
      f.classificacao?.toLowerCase().includes(termo)
  );
  renderizarListaFilmes(filtrados);
}

document.getElementById('busca-sessoes')?.addEventListener('input', filtrarSessoes);
document.getElementById('busca-filmes')?.addEventListener('input', filtrarFilmes);
document.getElementById('filme-titulo')?.addEventListener('input', atualizarPreviewCaminhoPoster);
document.getElementById('filme-poster-arquivo')?.addEventListener('change', atualizarPreviewCaminhoPoster);

/* =========================================
   POST /sessao
   ========================================= */
document.getElementById('form-nova-sessao')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('btn-salvar-sessao');

  const idFilme = Number(document.getElementById('sessao-filme').value);
  const idSala = Number(document.getElementById('sessao-sala').value);
  const dia = document.getElementById('sessao-dia').value;
  const horarioRaw = document.getElementById('sessao-horario').value;
  const horario = horarioRaw.length === 5 ? `${horarioRaw}:00` : horarioRaw;

  if (!idFilme || !idSala) {
    exibirFeedback('feedback-sessao', 'Selecione um filme e uma sala válidos.', 'erro');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Agendando...';

  try {
    await apiPost('/sessao', { dia, horario, id_sala: idSala, id_filme: idFilme });
    exibirFeedback('feedback-sessao', 'Sessão agendada com sucesso!', 'sucesso');
    await carregarSessoes();
  } catch (err) {
    console.error('Erro ao criar sessão:', err);
    exibirFeedback('feedback-sessao', err.message || 'Erro ao agendar sessão.', 'erro');
  } finally {
    btn.disabled = false;
    btn.textContent = '+ Agendar Sessão';
  }
});

/* =========================================
   UPLOAD DO PÔSTER + POST /filmes
   ========================================= */
document.getElementById('form-novo-filme')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('btn-salvar-filme');

  const titulo = document.getElementById('filme-titulo').value.trim();
  const arquivoPoster = document.getElementById('filme-poster-arquivo').files?.[0];

  if (!arquivoPoster) {
    exibirFeedback('feedback-filme', 'Selecione uma imagem para o pôster.', 'erro');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Enviando pôster...';

  try {
    // 1. Faz o upload do arquivo para salvar em /frontend/assets/img/posters/
    const formData = new FormData();
    formData.append('titulo', titulo);
    formData.append('poster', arquivoPoster);

    const uploadRes = await fetch(`${API_URL}/filmes/poster`, {
      method: 'POST',
      body: formData,
    });

    if (!uploadRes.ok) {
      throw new Error('Falha ao salvar a imagem do pôster no servidor.');
    }

    const { poster: caminhoPoster } = await uploadRes.json();

    // 2. Grava o filme no banco com o caminho gerado
    btn.textContent = 'Cadastrando filme...';
    await apiPost('/filmes', {
      titulo,
      genero: document.getElementById('filme-genero').value.trim(),
      classificacao: document.getElementById('filme-classificacao').value,
      ano: Number(document.getElementById('filme-ano').value),
      duracao: Number(document.getElementById('filme-duracao').value),
      audio: document.getElementById('filme-audio').value,
      legenda: document.getElementById('filme-legenda').value,
      poster: caminhoPoster,
      sinopse: document.getElementById('filme-sinopse').value.trim(),
    });

    e.target.reset();
    document.getElementById('filme-ano').value = '2026';
    atualizarPreviewCaminhoPoster();

    exibirFeedback('feedback-filme', `Filme "${titulo}" cadastrado com pôster em ${caminhoPoster}!`, 'sucesso');
    await carregarFilmes();
  } catch (err) {
    console.error('Erro ao cadastrar filme:', err);
    exibirFeedback('feedback-filme', err.message || 'Erro ao cadastrar filme.', 'erro');
  } finally {
    btn.disabled = false;
    btn.textContent = '+ Cadastrar Filme';
  }
});

async function inicializar() {
  const inputDia = document.getElementById('sessao-dia');
  if (inputDia) inputDia.value = new Date().toISOString().split('T')[0];

  await carregarFilialESalas();
  await carregarFilmes();
  await carregarSessoes();
}

inicializar();