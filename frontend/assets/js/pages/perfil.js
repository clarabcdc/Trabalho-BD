import { API_BASE_URL, apiGet } from '../services/api.js';
import { renderNavbar } from '../components/navBar.js';

const usuario = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');

if (!usuario) {
  window.location.href = './auth/login.html';
}

const inputNome = document.getElementById('input-nome');
const inputEmail = document.getElementById('input-email');
const inputCpf = document.getElementById('input-cpf');
const inputFuncao = document.getElementById('input-funcao');
const inputCinema = document.getElementById('input-cinema');
const avatarEl = document.getElementById('perfil-avatar');
const tituloNomeEl = document.getElementById('perfil-nome-titulo');
const subEmailEl = document.getElementById('perfil-email-subtitulo');
const tipoBadgeEl = document.getElementById('perfil-tipo-badge');
const btnTopoDashboard = document.getElementById('btn-topo-dashboard');
const camposFuncionarioEl = document.getElementById('campos-funcionario');
const conteudoAssinaturaEl = document.getElementById('conteudo-assinatura');
const feedbackPerfilEl = document.getElementById('feedback-perfil');

function normalizarLista(res, chave) {
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res[chave])) return res[chave];
  return [];
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function calcularTempoAssinatura(dataAssStr) {
  if (!dataAssStr) return 'Recente';
  const limpa = String(dataAssStr).split('T')[0];
  const [ano, mes, dia] = limpa.split('-').map(Number);
  if (!ano || !mes || !dia) return limpa;

  const inicio = new Date(ano, mes - 1, dia);
  const hoje = new Date();
  const diffDias = Math.max(0, Math.floor((hoje - inicio) / (1000 * 60 * 60 * 24)));

  if (diffDias < 30) return `${diffDias} dia(s)`;
  const meses = Math.floor(diffDias / 30);
  if (meses < 12) return `${meses} mês(es)`;
  const anos = Math.floor(meses / 12);
  const restoMeses = meses % 12;
  return restoMeses > 0 ? `${anos} ano(s) e ${restoMeses} mês(es)` : `${anos} ano(s)`;
}

function calcularProximaMensalidade(dataAssStr) {
  if (!dataAssStr) return 'Próximo ciclo';
  const limpa = String(dataAssStr).split('T')[0];
  const [, , dia] = limpa.split('-').map(Number);
  if (!dia) return '--/--/----';

  const hoje = new Date();
  let proxMes = hoje.getMonth();
  let proxAno = hoje.getFullYear();

  if (hoje.getDate() >= dia) {
    proxMes += 1;
    if (proxMes > 11) {
      proxMes = 0;
      proxAno += 1;
    }
  }

  const diaFmt = String(dia).padStart(2, '0');
  const mesFmt = String(proxMes + 1).padStart(2, '0');
  return `${diaFmt}/${mesFmt}/${proxAno}`;
}

function formatarDataBR(dataStr) {
  if (!dataStr) return '--/--/----';
  const limpa = String(dataStr).split('T')[0];
  const parts = limpa.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : limpa;
}

async function carregarDadosPerfil() {
  const nomeInicial = usuario.nome || 'Usuário';
  avatarEl.textContent = nomeInicial.charAt(0).toUpperCase();
  tituloNomeEl.textContent = nomeInicial;
  subEmailEl.textContent = usuario.email || '';

  inputNome.value = nomeInicial;
  inputEmail.value = usuario.email || '';

  const [resPessoas, resFuncionarios, resCinemas] = await Promise.all([
    apiGet('/pessoa').catch(() => []),
    apiGet('/funcionario').catch(() => []),
    apiGet('/cinema').catch(() => []),
  ]);

  const pessoas = normalizarLista(resPessoas, 'pessoas').map((p) =>
    Array.isArray(p) ? { cpf: p[0], nome: p[1], email: p[2] } : p
  );

  const funcionarios = normalizarLista(resFuncionarios, 'funcionarios').map((f) =>
    Array.isArray(f) ? { cpf: f[0], funcao: f[1], id_cinema: f[2] } : f
  );

  const cinemas = normalizarLista(resCinemas, 'cinemas').map((c) =>
    Array.isArray(c) ? { id_cinema: c[0], nome: c[1], localizacao: c[2] } : c
  );

  let cpfReal = usuario.cpf || '';
  if (!cpfReal) {
    const matchPessoa = pessoas.find(
      (p) => String(p.email || '').toLowerCase() === String(usuario.email || '').toLowerCase()
    );
    if (matchPessoa?.cpf) {
      cpfReal = matchPessoa.cpf;
      usuario.cpf = cpfReal;
    }
  }

  inputCpf.value = cpfReal || 'Não informado';

  const registroFunc = funcionarios.find((f) => String(f.cpf) === String(cpfReal));
  const isFuncionario = usuario.tipo === 'funcionario' || Boolean(registroFunc);

  if (isFuncionario) {
    usuario.tipo = 'funcionario';
    const funcaoFinal = registroFunc?.funcao || usuario.funcao || 'Colaborador';
    const idCinemaFinal = registroFunc?.id_cinema || usuario.id_cinema;
    const cinemaObj = cinemas.find((c) => Number(c.id_cinema) === Number(idCinemaFinal));

    usuario.funcao = funcaoFinal;
    if (idCinemaFinal) usuario.id_cinema = idCinemaFinal;
    localStorage.setItem('bigscreen_user', JSON.stringify(usuario));

    renderizarModoFuncionario(funcaoFinal, cinemaObj?.nome || `Unidade #${idCinemaFinal || '-'}`);
  } else {
    localStorage.setItem('bigscreen_user', JSON.stringify(usuario));
    await carregarAssinaturaCliente(cpfReal, usuario.email);
  }
}

function renderizarModoFuncionario(funcao, nomeCinema) {
  tipoBadgeEl.textContent = `Funcionário · ${funcao}`;
  tipoBadgeEl.classList.add('perfil-tipo-badge--func');
  btnTopoDashboard.style.display = 'inline-block';

  document.getElementById('titulo-card-dados').textContent = '🪪 Dados do Colaborador';
  document.getElementById('subtitulo-card-dados').textContent =
    'Suas credenciais de acesso e vínculo operacional na rede Big Screen.';

  camposFuncionarioEl.style.display = 'grid';
  inputFuncao.value = funcao;
  inputCinema.value = nomeCinema;

  document.getElementById('titulo-card-assinatura').textContent = '🎟️ Passe Funcionário';
  document.getElementById('subtitulo-card-assinatura').textContent =
    'Benefício corporativo exclusivo para colaboradores ativos da Big Screen.';

  conteudoAssinaturaEl.innerHTML = `
    <div class="assinatura-status-box">
      <div>
        <span class="assinatura-plano-nome">Clube Big Screen — Colaborador</span>
        <small style="color: #4ade80;">✓ Isenção de mensalidade e desconto corporativo ativo</small>
      </div>
      <span class="assinatura-badge assinatura-badge--ativa">Ativo</span>
    </div>

    <div class="assinatura-metricas">
      <div class="metrica-item">
        <span>Modalidade</span>
        <strong>Passe Funcionário</strong>
      </div>
      <div class="metrica-item">
        <span>Mensalidade</span>
        <strong>Isento (Corporativo)</strong>
      </div>
      <div class="metrica-item">
        <span>Cargo Vinculado</span>
        <strong>${funcao}</strong>
      </div>
      <div class="metrica-item">
        <span>Acesso Administrativo</span>
        <strong>Liberado</strong>
      </div>
    </div>

    <div class="assinatura-acoes">
      <a href="./funcionario/dashboard.html" class="btn-assinar-agora">
        📊 Ir para o Dashboard
      </a>
      <a
        href="./cliente/meus_pedidos.html"
        class="btn-assinar-agora btn-assinar-agora--secundario"
      >
        🛍️ Minhas Compras
      </a>
    </div>
  `;
}

async function carregarAssinaturaCliente(cpf, email) {
  try {
    const queryParam = cpf
      ? `cpf=${encodeURIComponent(cpf)}`
      : `email=${encodeURIComponent(email)}`;

    const [resClientes, resClubes] = await Promise.all([
      apiGet(`/cliente?${queryParam}`),
      apiGet('/clube').catch(() => []),
    ]);

    const listaClientes = Array.isArray(resClientes) ? resClientes : [];
    const rawCli = listaClientes[0];

    if (!rawCli) {
      throw new Error('Cliente não encontrado');
    }

    const cliente = Array.isArray(rawCli)
      ? {
          cpf: rawCli[0],
          nome: rawCli[1],
          email: rawCli[2],
          cod_clube: rawCli[3],
          status_assinatura: rawCli[4],
          data_ass: rawCli[5],
        }
      : rawCli;

    const statusLower = String(cliente.status_assinatura || '').toLowerCase();
    const possuiPlanoAtivo =
      cliente.cod_clube != null &&
      cliente.cod_clube !== '' &&
      (statusLower === 'ativo' || statusLower === 'ativa');

    if (!possuiPlanoAtivo) {
      conteudoAssinaturaEl.innerHTML = `
        <div class="assinatura-status-box">
          <div>
            <span class="assinatura-plano-nome">Sem plano ativo</span>
            <small style="color: #9ca3af;">
              ${
                statusLower === 'cancelado' || statusLower === 'cancelada'
                  ? 'Sua assinatura anterior foi cancelada. Reative quando quiser!'
                  : 'Assine o Clube Big Screen e aproveite benefícios exclusivos nos ingressos.'
              }
            </small>
          </div>
          <span class="assinatura-badge assinatura-badge--inativa">
            ${statusLower === 'cancelado' || statusLower === 'cancelada' ? 'Cancelada' : 'Inativa'}
          </span>
        </div>
        <div class="assinatura-acoes">
          <a href="./cliente/clube.html" class="btn-assinar-agora">Conhecer Planos</a>
          <a href="./cliente/minha_assinatura.html" class="btn-assinar-agora btn-assinar-agora--secundario">
            Histórico de Faturas
          </a>
        </div>
      `;
      return;
    }

    const clubes = (Array.isArray(resClubes) ? resClubes : []).map((cl) =>
      Array.isArray(cl) ? { cod: Number(cl[0]), tipo: cl[1] } : { cod: Number(cl.cod), tipo: cl.tipo }
    );
    const clubeAtual = clubes.find((cl) => cl.cod === Number(cliente.cod_clube));
    const nomePlano = clubeAtual?.tipo || `Plano #${cliente.cod_clube}`;

    const resMensalidades = await apiGet(
      `/clube/mensalidade?cod_clube=${encodeURIComponent(cliente.cod_clube)}`
    ).catch(() => []);

    const mensalidades = (Array.isArray(resMensalidades) ? resMensalidades : [])
      .map((m) =>
        Array.isArray(m)
          ? { cod_clube: Number(m[0]), mes: Number(m[1]), ano: Number(m[2]), valor: Number(m[3]) }
          : {
              cod_clube: Number(m.cod_clube),
              mes: Number(m.mes),
              ano: Number(m.ano),
              valor: Number(m.valor),
            }
      )
      .sort((a, b) => b.ano - a.ano || b.mes - a.mes);

    const valorMensalAtual = mensalidades[0]?.valor ?? null;
    const tempoAssinatura = calcularTempoAssinatura(cliente.data_ass);
    const proximaCobranca = calcularProximaMensalidade(cliente.data_ass);

    conteudoAssinaturaEl.innerHTML = `
      <div class="assinatura-status-box">
        <div>
          <span class="assinatura-plano-nome">Clube ${nomePlano}</span>
          <small style="color: #4ade80;">
            ✓ Assinatura ativa${valorMensalAtual !== null ? ` · ${formatarMoeda(valorMensalAtual)}/mês` : ''}
          </small>
        </div>
        <span class="assinatura-badge assinatura-badge--ativa">Ativa</span>
      </div>

      <div class="assinatura-metricas">
        <div class="metrica-item">
          <span>Assinante desde</span>
          <strong>${formatarDataBR(cliente.data_ass)}</strong>
        </div>
        <div class="metrica-item">
          <span>Tempo de clube</span>
          <strong>${tempoAssinatura}</strong>
        </div>
        <div class="metrica-item">
          <span>Próxima mensalidade</span>
          <strong>${proximaCobranca}</strong>
        </div>
        <div class="metrica-item">
          <span>Valor Mensal</span>
          <strong>${valorMensalAtual !== null ? formatarMoeda(valorMensalAtual) : 'Conforme plano'}</strong>
        </div>
      </div>

      <div class="assinatura-acoes">
        <a href="./cliente/minha_assinatura.html" class="btn-assinar-agora">
          📄 Detalhes e Faturas
        </a>
        <a href="./cliente/clube.html" class="btn-assinar-agora btn-assinar-agora--secundario">
          Alterar Plano
        </a>
        <button type="button" class="btn-cancelar-assinatura" id="btn-cancelar-assinatura">
          Cancelar Assinatura
        </button>
      </div>
    `;

    document.getElementById('btn-cancelar-assinatura')?.addEventListener('click', async () => {
      if (!confirm('Tem certeza que deseja cancelar sua assinatura do Clube Big Screen?')) return;

      const delResp = await fetch(`${API_BASE_URL}/cliente/cancelar`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cpf: cliente.cpf }),
      });

      if (!delResp.ok) {
        alert('Não foi possível cancelar a assinatura no momento.');
        return;
      }

      await carregarAssinaturaCliente(cliente.cpf, email);
    });
  } catch (err) {
    console.error(err);
    conteudoAssinaturaEl.innerHTML =
      '<p class="texto-carregando">Não foi possível carregar os detalhes da assinatura.</p>';
  }
}

document.getElementById('form-perfil').addEventListener('submit', async (e) => {
  e.preventDefault();

  const novoNome = inputNome.value.trim();
  const novoEmail = inputEmail.value.trim();
  if (!novoNome || !novoEmail) return;

  if (usuario.cpf && usuario.cpf !== 'Não informado') {
    await fetch(`${API_BASE_URL}/pessoa`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cpf: usuario.cpf, nome: novoNome, email: novoEmail })
    }).catch(() => {});
  }

  usuario.nome = novoNome;
  usuario.email = novoEmail;
  localStorage.setItem('bigscreen_user', JSON.stringify(usuario));

  avatarEl.textContent = novoNome.charAt(0).toUpperCase();
  tituloNomeEl.textContent = novoNome;
  subEmailEl.textContent = novoEmail;

  renderNavbar({ activePage: 'home', basePath: '..' });

  feedbackPerfilEl.textContent = '✓ Dados atualizados com sucesso!';
  feedbackPerfilEl.className = 'feedback-inline sucesso';
  feedbackPerfilEl.style.display = 'block';

  setTimeout(() => {
    feedbackPerfilEl.style.display = 'none';
  }, 3000);
});

carregarDadosPerfil().then(() => {
  if (window.location.hash === '#assinatura') {
    document.getElementById('assinatura')?.scrollIntoView({ behavior: 'smooth' });
  }
});