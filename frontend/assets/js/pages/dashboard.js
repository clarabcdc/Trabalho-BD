import { apiGet } from '../services/api.js';

const usuarioRaw = localStorage.getItem('bigscreen_user');
const usuario = usuarioRaw ? JSON.parse(usuarioRaw) : null;

if (!usuario || (usuario.tipo !== 'funcionario' && usuario.tipo !== 'gerente')) {
  window.location.href = '../auth/login.html';
} else {
  const primeiroNome = (usuario.nome || '').trim().split(/\s+/)[0] || 'Funcionário';

  document.getElementById('saudacao-funcionario').textContent = `Olá, ${primeiroNome}!`;
  document.getElementById('nome-cinema').textContent = usuario.nome_cinema || 'Unidade não informada';
  document.getElementById('endereco-cinema').textContent = usuario.localizacao_cinema || '';
  document.getElementById('funcao-funcionario').textContent = usuario.funcao || 'Funcionário';

  if (usuario.tipo === 'gerente') {
    const secaoGerencia = document.getElementById('modulos-gerencia');
    if (secaoGerencia) secaoGerencia.hidden = false;
  }

  iniciarFiltroFilmesCartaz(usuario);
}

const DIAS_SEMANA_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function formatarDataISO(dateObj) {
  const ano = dateObj.getFullYear();
  const mes = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dia = String(dateObj.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function formatarDataBR(dataStr) {
  if (!dataStr) return '--/--/----';
  const limpa = String(dataStr).split('T')[0];
  const [ano, mes, dia] = limpa.split('-');
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : limpa;
}

function formatarDiaSessaoPT(dataISO) {
  if (!dataISO) return '';
  const limpa = String(dataISO).trim().split('T')[0];
  const [ano, mes, dia] = limpa.split('-').map(Number);
  if (!ano || !mes || !dia) return limpa;

  const dataObj = new Date(ano, mes - 1, dia);
  const diaSemana = DIAS_SEMANA_PT[dataObj.getDay()];
  const diaFmt = String(dia).padStart(2, '0');
  const mesFmt = String(mes).padStart(2, '0');

  return `${diaSemana}, ${diaFmt}/${mesFmt}`;
}

function formatarListaDiasPT(diasRaw) {
  if (!diasRaw) return 'Sem dias informados';
  const lista = Array.isArray(diasRaw)
    ? diasRaw
    : String(diasRaw).split(',').filter(Boolean);

  return lista.map(formatarDiaSessaoPT).join(' · ');
}

function resolverPoster(poster) {
  if (!poster) return '../../assets/img/icons/Popcorn.svg';
  if (poster.startsWith('http') || poster.startsWith('/') || poster.startsWith('..')) {
    return poster;
  }
  return `../../assets/img/${poster}`;
}

function escaparHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function iniciarFiltroFilmesCartaz(user) {
  const form = document.getElementById('form-filtro-cartaz');
  const inputInicio = document.getElementById('data-inicio');
  const inputFim = document.getElementById('data-fim');
  const statusEl = document.getElementById('cartaz-status');
  const gridEl = document.getElementById('lista-filmes-cartaz');

  const hoje = new Date();
  const daqui7Dias = new Date();
  daqui7Dias.setDate(hoje.getDate() + 7);

  inputInicio.value = formatarDataISO(hoje);
  inputFim.value = formatarDataISO(daqui7Dias);

  async function carregarFilmes() {
    const dataInicio = inputInicio.value;
    const dataFim = inputFim.value;

    if (!user.id_cinema) {
      statusEl.textContent = 'Nenhuma filial vinculada a este funcionário.';
      return;
    }

    if (dataInicio > dataFim) {
      statusEl.textContent = 'A data de início deve ser anterior ou igual à data de fim.';
      gridEl.innerHTML = '';
      return;
    }

    statusEl.textContent = 'Buscando filmes em cartaz...';
    gridEl.innerHTML = '';

    try {
      const params = new URLSearchParams({
        id_cinema: user.id_cinema,
        data_inicio: dataInicio,
        data_fim: dataFim,
      });

      const res = await apiGet(`/dashboard/filmes-cartaz?${params.toString()}`);
      const filmes = Array.isArray(res) ? res : [];

      if (filmes.length === 0) {
        statusEl.textContent = `Nenhum filme com sessões na unidade ${user.nome_cinema || ''} entre ${formatarDataBR(dataInicio)} e ${formatarDataBR(dataFim)}.`;
        return;
      }

      statusEl.textContent = `${filmes.length} ${filmes.length === 1 ? 'filme encontrado' : 'filmes encontrados'} entre ${formatarDataBR(dataInicio)} e ${formatarDataBR(dataFim)}.`;

      gridEl.innerHTML = filmes
        .map((f) => {
          const legendaTxt = f.legenda ? ` · Leg: ${escaparHtml(f.legenda)}` : '';
          const diasFormatados = formatarListaDiasPT(f.dias_sessoes);

          return `
            <article class="cartaz-card">
              <img
                src="${escaparHtml(resolverPoster(f.poster))}"
                alt="Pôster de ${escaparHtml(f.titulo)}"
                class="cartaz-card__poster"
                onerror="this.src='../../assets/img/icons/Popcorn.svg'"
              />
              <div class="cartaz-card__corpo">
                <div>
                  <div class="cartaz-card__badges">
                    <span class="cartaz-badge">${escaparHtml(f.classificacao || 'Livre')}</span>
                    <span class="cartaz-badge cartaz-badge--formato">${escaparHtml(f.formatos || '2D')}</span>
                  </div>

                  <h3 class="cartaz-card__titulo">${escaparHtml(f.titulo)}</h3>
                  <p class="cartaz-card__meta">${escaparHtml(f.genero)} · ${escaparHtml(f.duracao)}</p>
                  <p class="cartaz-card__meta">Áudio: ${escaparHtml(f.audio)}${legendaTxt}</p>
                </div>

                <div class="cartaz-card__rodape">
                  <span class="cartaz-card__dias-label">Dias com sessão:</span>
                  <strong class="cartaz-card__dias-lista">${escaparHtml(diasFormatados)}</strong>
                </div>
              </div>
            </article>
          `;
        })
        .join('');
    } catch (erro) {
      console.error('Erro ao buscar filmes em cartaz:', erro);
      statusEl.textContent = 'Não foi possível carregar os filmes em cartaz da filial.';
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    carregarFilmes();
  });

  carregarFilmes();
}