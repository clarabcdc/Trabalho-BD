import { API_BASE_URL, apiGet } from '../services/api.js';
import {
  obterClienteLogado,
  obterPlanoPendente,
  limparPlanoPendente,
  salvarAssinaturaAtiva,
} from '../services/clubeFluxo.js';

const PLANOS_MAP = {
  basic: {
    id: 'basic',
    cod: 1,
    tag: 'Essencial',
    nome: 'BIG BASIC',
    valor: 19.9,
    descricao: 'Para quem vai ao cinema de vez em quando e quer economizar.',
    vantagens: [
      'Desconto em ingressos 2D',
      'Cancele quando quiser',
      'Acesso ao app e ao histórico de pedidos',
    ],
  },
  plus: {
    id: 'plus',
    cod: 2,
    tag: 'Favorito',
    nome: 'BIG PLUS',
    valor: 39.9,
    descricao: 'O equilíbrio perfeito entre ingressos e bomboniere.',
    vantagens: [
      'Tudo do BIG BASIC',
      'Desconto em ingressos 2D e 3D',
      'Combos da bomboniere com desconto',
      'Prioridade na escolha de assentos',
    ],
  },
  vip: {
    id: 'vip',
    cod: 3,
    tag: 'Premium',
    nome: 'BIG VIP',
    valor: 69.9,
    descricao: 'A experiência completa, do começo ao fim da sessão.',
    vantagens: [
      'Tudo do BIG PLUS',
      'Acesso às salas VIP',
      'Pré-estreias exclusivas',
      'Maior desconto em ingressos e combos',
    ],
  },
};

function moeda(v) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function mascararCpf(cpf) {
  const d = String(cpf || '').replace(/\D/g, '');
  if (d.length !== 11) return cpf || '-';
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

async function resolverCliente(usuario) {
  if (usuario?.cpf) return usuario;
  const pessoas = await apiGet(`/pessoa?email=${encodeURIComponent(usuario.email)}`).catch(() => []);
  const p = Array.isArray(pessoas) ? pessoas[0] : null;
  if (!p) return usuario;
  const cpf = Array.isArray(p) ? p[0] : p.cpf;
  const nome = Array.isArray(p) ? p[1] : p.nome;
  return { ...usuario, cpf, nome: nome || usuario.nome };
}

function obterPlanoSelecionado() {
  const param = new URLSearchParams(window.location.search).get('plano');
  const pendente = obterPlanoPendente();
  const chave = param || pendente?.id || 'basic';
  const base = PLANOS_MAP[chave] || PLANOS_MAP.basic;
  return {
    ...base,
    ...(pendente && pendente.id === base.id ? pendente : {}),
  };
}

async function sincronizarPlanoComBanco(plano) {
  try {
    const [clubesRes, mensalidadesRes] = await Promise.all([
      apiGet('/clube').catch(() => []),
      apiGet('/clube/mensalidade').catch(() => []),
    ]);

    const clubes = (Array.isArray(clubesRes) ? clubesRes : clubesRes?.clubes || []).map((c) =>
      Array.isArray(c)
        ? { cod: Number(c[0]), tipo: String(c[1] || '') }
        : { cod: Number(c.cod ?? c.cod_clube), tipo: String(c.tipo || '') }
    );

    const clubeMatch =
      clubes.find((c) => c.tipo.toLowerCase().includes(plano.id)) ||
      clubes.find((c) => c.cod === Number(plano.cod));

    if (!clubeMatch) return plano;

    const codFinal = clubeMatch.cod;
    const mensalidades = (
      Array.isArray(mensalidadesRes) ? mensalidadesRes : mensalidadesRes?.mensalidades || []
    )
      .map((m) =>
        Array.isArray(m)
          ? { cod_clube: Number(m[0]), mes: Number(m[1]), ano: Number(m[2]), valor: Number(m[3]) }
          : {
              cod_clube: Number(m.cod_clube ?? m.cod),
              mes: Number(m.mes),
              ano: Number(m.ano),
              valor: Number(m.valor),
            }
      )
      .filter((m) => m.cod_clube === codFinal && !Number.isNaN(m.valor))
      .sort((a, b) => b.ano - a.ano || b.mes - a.mes);

    return {
      ...plano,
      cod: codFinal,
      nome: clubeMatch.tipo || plano.nome,
      valor: mensalidades[0]?.valor ?? plano.valor,
    };
  } catch {
    return plano;
  }
}

function renderizarResumo(plano) {
  const box = document.getElementById('resumo-plano-box');
  if (plano.id === 'vip') box?.classList.add('assinar-resumo--vip');

  document.getElementById('resumo-tag').textContent = plano.tag || 'CLUBE BIG SCREEN';
  document.getElementById('resumo-nome').textContent = plano.nome;
  document.getElementById('resumo-desc').textContent = plano.descricao || '';

  const [inteiro, centavos] = Number(plano.valor || 0)
    .toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .split(',');
  document.getElementById('resumo-valor').innerHTML = `${inteiro}<small>,${centavos}</small>`;
  document.getElementById('resumo-total').textContent = moeda(plano.valor);
  document.getElementById('resumo-data-hoje').textContent = new Date().toLocaleDateString('pt-BR');

  const lista = document.getElementById('resumo-beneficios');
  lista.innerHTML = (plano.vantagens || []).map((v) => `<li>${v}</li>`).join('');
}

function configurarFormasPagamento() {
  document.querySelectorAll('.forma-opcao').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.forma-opcao').forEach((c) => c.classList.remove('selecionada'));
      card.classList.add('selecionada');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });
}

async function initAssinar() {
  const logado = obterClienteLogado();
  if (!logado) {
    window.location.href = '../auth/login.html';
    return;
  }

  const cliente = await resolverCliente(logado);
  const planoInicial = obterPlanoSelecionado();
  const plano = await sincronizarPlanoComBanco(planoInicial);

  document.getElementById('box-titular').innerHTML = `
    <div class="titular-item">
      <span>Titular da Assinatura</span>
      <strong>${cliente.nome || 'Cliente'}</strong>
    </div>
    <div class="titular-item">
      <span>CPF</span>
      <strong>${mascararCpf(cliente.cpf)}</strong>
    </div>
  `;

  renderizarResumo(plano);
  configurarFormasPagamento();

  const btn = document.getElementById('btn-confirmar-assinatura');
  btn?.addEventListener('click', async () => {
    const forma =
      document.querySelector('input[name="forma_pagamento"]:checked')?.value || 'PIX';

    btn.disabled = true;
    btn.textContent = 'Processando...';

    try {
      const resp = await fetch(`${API_BASE_URL}/cliente/assinar`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cpf: cliente.cpf,
          cod_clube: plano.cod,
          tipo: plano.nome,
          forma,
        }),
      });

      if (!resp.ok) {
        alert('Não foi possível concluir a assinatura. Verifique os dados e tente novamente.');
        btn.disabled = false;
        btn.textContent = 'Confirmar e Assinar';
        return;
      }

      salvarAssinaturaAtiva({
        ...plano,
        cpf: cliente.cpf,
        titular: cliente.nome,
        status: 'Ativa',
        dataAssinatura: new Date().toLocaleDateString('pt-BR'),
        formaPagamento: forma,
      });
      limparPlanoPendente();

      window.location.href = './minha_assinatura.html';
    } catch (erro) {
      console.error(erro);
      alert('Erro de conexão com o servidor.');
      btn.disabled = false;
      btn.textContent = 'Confirmar e Assinar';
    }
  });
}

initAssinar();