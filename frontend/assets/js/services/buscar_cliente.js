import { API_BASE_URL, apiGet } from '../services/api.js';

const usuarioLogado = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');
const isEquipe =
  usuarioLogado &&
  (usuarioLogado.tipo === 'funcionario' ||
    usuarioLogado.tipo === 'gerente' ||
    Boolean(usuarioLogado.funcao));

if (!usuarioLogado) {
  window.location.href = '../auth/login.html';
} else if (!isEquipe) {
  window.location.href = '../../index.html';
}

const formBusca = document.getElementById('form-busca-cliente');
const tipoBuscaEl = document.getElementById('tipo-busca');
const termoBuscaEl = document.getElementById('termo-busca');
const feedbackBuscaEl = document.getElementById('feedback-busca');
const resultadosClientesEl = document.getElementById('resultados-clientes');

const painelClienteEl = document.getElementById('painel-cliente');
const clienteNomeEl = document.getElementById('cliente-nome');
const clienteCpfEl = document.getElementById('cliente-cpf');
const clienteEmailEl = document.getElementById('cliente-email');

const cardAssinaturaEl = document.getElementById('card-assinatura');
const feedbackAssinaturaEl = document.getElementById('feedback-assinatura');
const assinaturaStatusEl = document.getElementById('assinatura-status');
const assinaturaPlanoEl = document.getElementById('assinatura-plano');
const assinaturaDataEl = document.getElementById('assinatura-data');
const formAssinaturaEl = document.getElementById('form-assinatura-cliente');
const selectPlanoClubeEl = document.getElementById('select-plano-clube');
const selectFormaPagamentoEl = document.getElementById('select-forma-pagamento');
const btnSalvarAssinaturaEl = document.getElementById('btn-salvar-assinatura');
const btnCancelarAssinaturaEl = document.getElementById('btn-cancelar-assinatura');

const listaIngressosEl = document.getElementById('lista-ingressos-cliente');
const contadorIngressosEl = document.getElementById('contador-ingressos');

const listaProdutosCompradosEl = document.getElementById('lista-produtos-comprados');
const contadorPedidosCompradosEl = document.getElementById('contador-pedidos-comprados');

let clienteSelecionado = null;
let assinaturaAtualCliente = null;
let catalogoClubes = [];
let timerAlertaAssinatura = null;

function escapar(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function mostrarAlertaAssinatura(mensagem, tipo = 'erro') {
  if (!feedbackAssinaturaEl || !cardAssinaturaEl) return;

  clearTimeout(timerAlertaAssinatura);
  cardAssinaturaEl.classList.remove('bloco-card--erro');
  feedbackAssinaturaEl.classList.remove(
    'assinatura-alerta--visivel',
    'assinatura-alerta--erro',
    'assinatura-alerta--sucesso'
  );

  void cardAssinaturaEl.offsetWidth;

  feedbackAssinaturaEl.textContent = mensagem;
  feedbackAssinaturaEl.classList.add('assinatura-alerta--visivel');

  if (tipo === 'erro') {
    cardAssinaturaEl.classList.add('bloco-card--erro');
    feedbackAssinaturaEl.classList.add('assinatura-alerta--erro');
  } else {
    feedbackAssinaturaEl.classList.add('assinatura-alerta--sucesso');
  }

  timerAlertaAssinatura = setTimeout(() => {
    cardAssinaturaEl.classList.remove('bloco-card--erro');
    feedbackAssinaturaEl.classList.remove(
      'assinatura-alerta--visivel',
      'assinatura-alerta--erro',
      'assinatura-alerta--sucesso'
    );
  }, 4500);
}

function limparAlertaAssinatura() {
  clearTimeout(timerAlertaAssinatura);
  cardAssinaturaEl?.classList.remove('bloco-card--erro');
  feedbackAssinaturaEl?.classList.remove(
    'assinatura-alerta--visivel',
    'assinatura-alerta--erro',
    'assinatura-alerta--sucesso'
  );
  if (feedbackAssinaturaEl) feedbackAssinaturaEl.textContent = '';
}

function normalizarCpf(cpf) {
  return String(cpf || '').replace(/\D/g, '');
}

function formatarCpf(cpf) {
  const digits = normalizarCpf(cpf);
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  }
  return cpf || '-';
}

function formatarDataBR(dataStr) {
  if (!dataStr) return '-';
  const limpo = String(dataStr).trim().slice(0, 10);
  const partes = limpo.split('-');
  if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
  return limpo;
}

function formatarHora(horaStr) {
  if (!horaStr) return '';
  const match = String(horaStr).match(/(\d{1,2}:\d{2})/);
  return match ? match[1].padStart(5, '0') : String(horaStr).slice(0, 5);
}

function parseNumeroSeguro(val, fallback = 0) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : fallback;
  if (val === null || val === undefined || val === '') return fallback;
  const limpo = String(val).replace(/[^\d,.-]/g, '').replace(',', '.');
  const num = Number(limpo);
  return Number.isFinite(num) ? num : fallback;
}

function formatarMoeda(valor) {
  return parseNumeroSeguro(valor, 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function mapearCliente(item) {
  if (Array.isArray(item)) {
    return {
      cpf: String(item[0] || ''),
      nome: String(item[1] || ''),
      email: String(item[2] || '')
    };
  }
  return {
    cpf: String(item.cpf || ''),
    nome: String(item.nome || ''),
    email: String(item.email || '')
  };
}

function mapearProduto(prod) {
  if (Array.isArray(prod)) {
    return {
      id_prod: parseNumeroSeguro(prod[0], 0),
      nome: String(prod[1] || `Produto #${prod[0]}`),
      valor: parseNumeroSeguro(prod[2], 0),
      descricao: prod[3] || '',
      tamanho: prod[4] || ''
    };
  }
  return {
    id_prod: parseNumeroSeguro(prod.id_prod ?? prod.id, 0),
    nome: String(prod.nome || prod.nome_prod || `Produto #${prod.id_prod ?? prod.id}`),
    valor: parseNumeroSeguro(prod.valor ?? prod.preco, 0),
    descricao: prod.descricao || '',
    tamanho: prod.tamanho || ''
  };
}

function mapearClube(clube) {
  if (Array.isArray(clube)) {
    return {
      cod: Number(clube[0]),
      tipo: String(clube[1] || `Plano #${clube[0]}`)
    };
  }
  return {
    cod: Number(clube.cod ?? clube.cod_clube),
    tipo: String(clube.tipo || clube.plano || `Plano #${clube.cod ?? clube.cod_clube}`)
  };
}

async function carregarCatalogoClubes() {
  try {
    const res = await apiGet('/clube').catch(() => []);
    catalogoClubes = (Array.isArray(res) ? res : []).map(mapearClube);

    if (selectPlanoClubeEl) {
      selectPlanoClubeEl.innerHTML =
        '<option value="">Escolha um plano...</option>' +
        catalogoClubes
          .map((c) => `<option value="${c.cod}">${escapar(c.tipo)}</option>`)
          .join('');
    }
  } catch (err) {
    console.error('Erro ao carregar clubes:', err);
  }
}

async function buscarClientes(tipo, termo) {
  feedbackBuscaEl.textContent = 'Buscando clientes...';
  resultadosClientesEl.innerHTML = '';

  const params = new URLSearchParams();
  if (tipo === 'cpf') {
    params.set('cpf', termo.trim());
  } else {
    params.set('nome', termo.trim());
  }

  try {
    const res = await apiGet(`/cliente?${params.toString()}`);
    let clientes = (Array.isArray(res) ? res : []).map(mapearCliente);

    if (tipo === 'cpf') {
      const alvoCpf = normalizarCpf(termo);
      clientes = clientes.filter((c) => normalizarCpf(c.cpf).includes(alvoCpf));
    } else {
      const alvoNome = termo.trim().toLowerCase();
      clientes = clientes.filter((c) => c.nome.toLowerCase().includes(alvoNome));
    }

    if (clientes.length === 0) {
      feedbackBuscaEl.textContent = 'Nenhum cliente encontrado com esse filtro.';
      return;
    }

    feedbackBuscaEl.textContent = `${clientes.length} cliente(s) encontrado(s).`;

    resultadosClientesEl.innerHTML = clientes
      .map(
        (c, idx) => `
        <button
          type="button"
          class="cliente-chip ${idx === 0 ? 'cliente-chip--ativo' : ''}"
          data-cpf="${escapar(c.cpf)}"
        >
          ${escapar(c.nome)}
        </button>
      `
      )
      .join('');

    resultadosClientesEl.querySelectorAll('.cliente-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        resultadosClientesEl
          .querySelectorAll('.cliente-chip')
          .forEach((b) => b.classList.remove('cliente-chip--ativo'));
        btn.classList.add('cliente-chip--ativo');

        const escolhido = clientes.find((c) => normalizarCpf(c.cpf) === normalizarCpf(btn.dataset.cpf));
        if (escolhido) selecionarCliente(escolhido);
      });
    });

    await selecionarCliente(clientes[0]);
  } catch (err) {
    console.error('Erro ao buscar clientes:', err);
    feedbackBuscaEl.textContent = 'Erro ao consultar clientes no servidor.';
  }
}

async function selecionarCliente(cliente) {
  clienteSelecionado = cliente;
  painelClienteEl.classList.add('cliente-painel--visivel');
  limparAlertaAssinatura();

  clienteNomeEl.textContent = cliente.nome || '-';
  clienteCpfEl.textContent = formatarCpf(cliente.cpf);
  clienteEmailEl.textContent = cliente.email || '-';

  await Promise.all([
    carregarAssinatura(cliente),
    carregarIngressos(cliente),
    carregarProdutosComprados(cliente)
  ]);
}

async function carregarAssinatura(cliente) {
  assinaturaStatusEl.textContent = 'Carregando...';
  assinaturaStatusEl.className = 'status-badge';
  btnCancelarAssinaturaEl.disabled = true;
  assinaturaAtualCliente = null;

  try {
    let dadosAssinatura = null;

    if (cliente.cpf) {
      const listaAss = await apiGet(
        `/cliente/assinatura?cpf=${encodeURIComponent(cliente.cpf)}`
      ).catch(() => []);
      if (Array.isArray(listaAss) && listaAss.length > 0) {
        const item = listaAss[0];
        dadosAssinatura = Array.isArray(item)
          ? {
              cpf: item[0],
              nome: item[1],
              email: item[2],
              cod_clube: item[3],
              clube: item[4],
              status_assinatura: item[5],
              data_ass: item[6]
            }
          : item;
      }
    }

    if (!dadosAssinatura && cliente.email) {
      const respPedidos = await fetch(
        `${API_BASE_URL}/meus_pedidos?email=${encodeURIComponent(cliente.email)}`
      );
      if (respPedidos.ok) {
        const json = await respPedidos.json();
        if (json && json.assinatura) {
          dadosAssinatura = json.assinatura;
        }
      }
    }

    const ativa =
      dadosAssinatura &&
      String(dadosAssinatura.status_assinatura || '').toLowerCase() === 'ativo' &&
      Boolean(dadosAssinatura.clube || dadosAssinatura.plano || dadosAssinatura.cod_clube);

    assinaturaAtualCliente = ativa ? dadosAssinatura : null;

    if (ativa) {
      const nomePlano =
        dadosAssinatura.clube || dadosAssinatura.plano || `Plano #${dadosAssinatura.cod_clube}`;
      assinaturaPlanoEl.textContent = nomePlano;
      assinaturaDataEl.textContent = formatarDataBR(dadosAssinatura.data_ass);
      assinaturaStatusEl.textContent = 'Ativa';
      assinaturaStatusEl.className = 'status-badge status-badge--ativo';
      btnCancelarAssinaturaEl.disabled = false;
      btnSalvarAssinaturaEl.textContent = 'Alterar Plano';

      const clubeMatch = catalogoClubes.find(
        (c) =>
          Number(c.cod) === Number(dadosAssinatura.cod_clube) ||
          c.tipo.toLowerCase() === String(nomePlano).toLowerCase()
      );
      if (clubeMatch && selectPlanoClubeEl) {
        selectPlanoClubeEl.value = String(clubeMatch.cod);
      }
    } else {
      assinaturaPlanoEl.textContent = 'Nenhuma';
      assinaturaDataEl.textContent = '-';
      assinaturaStatusEl.textContent = 'Inativa / Sem plano';
      assinaturaStatusEl.className = 'status-badge status-badge--inativo';
      btnCancelarAssinaturaEl.disabled = true;
      btnSalvarAssinaturaEl.textContent = 'Adicionar Plano';
      if (selectPlanoClubeEl) selectPlanoClubeEl.value = '';
    }
  } catch (err) {
    console.error('Erro ao carregar assinatura:', err);
    assinaturaStatusEl.textContent = 'Indisponível';
  }
}

async function salvarOuAlterarAssinaturaCliente(e) {
  e.preventDefault();
  if (!clienteSelecionado) return;

  limparAlertaAssinatura();

  const codClube = Number(selectPlanoClubeEl?.value);
  const forma = selectFormaPagamentoEl?.value || 'PIX';

  if (!codClube) {
    mostrarAlertaAssinatura('Erro: selecione um plano do clube antes de continuar.', 'erro');
    return;
  }

  const clubeEscolhido = catalogoClubes.find((c) => Number(c.cod) === codClube);
  const tipoPlano =
    clubeEscolhido?.tipo || selectPlanoClubeEl?.selectedOptions?.[0]?.textContent?.trim() || '';

  const acaoTexto = assinaturaAtualCliente ? 'alterar o plano' : 'adicionar a assinatura';
  if (!confirm(`Deseja ${acaoTexto} de ${clienteSelecionado.nome}?`)) return;

  btnSalvarAssinaturaEl.disabled = true;
  const textoAnterior = btnSalvarAssinaturaEl.textContent;
  btnSalvarAssinaturaEl.textContent = 'Processando...';

  try {
    const resp = await fetch(`${API_BASE_URL}/cliente/assinar`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cpf: clienteSelecionado.cpf,
        cod_clube: codClube,
        tipo: tipoPlano,
        forma
      })
    });

    if (!resp.ok) {
      let detalhe = '';
      try {
        const corpo = await resp.text();
        detalhe = corpo.replace(/^"|"$/g, '').trim();
      } catch {
        detalhe = '';
      }
      mostrarAlertaAssinatura(
        `Erro ao ${assinaturaAtualCliente ? 'alterar' : 'cadastrar'} a assinatura (${resp.status})${detalhe && !detalhe.startsWith('<!doctype') ? `: ${detalhe}` : '. Verifique os dados e tente novamente.'}`,
        'erro'
      );
      btnSalvarAssinaturaEl.disabled = false;
      btnSalvarAssinaturaEl.textContent = textoAnterior;
      return;
    }

    mostrarAlertaAssinatura(
      assinaturaAtualCliente
        ? 'Assinatura alterada com sucesso!'
        : 'Nova assinatura cadastrada com sucesso!',
      'sucesso'
    );
    btnSalvarAssinaturaEl.disabled = false;
    await carregarAssinatura(clienteSelecionado);
  } catch (err) {
    console.error('Erro ao salvar/alterar assinatura:', err);
    mostrarAlertaAssinatura('Erro de conexão ao atualizar a assinatura.', 'erro');
    btnSalvarAssinaturaEl.disabled = false;
    btnSalvarAssinaturaEl.textContent = textoAnterior;
  }
}

async function cancelarAssinaturaCliente() {
  if (!clienteSelecionado) return;
  if (!confirm(`Deseja realmente cancelar o plano de ${clienteSelecionado.nome}?`)) return;

  limparAlertaAssinatura();

  try {
    let resp = await fetch(`${API_BASE_URL}/cliente/cancelar`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cpf: clienteSelecionado.cpf })
    });

    if (!resp.ok && clienteSelecionado.email) {
      resp = await fetch(
        `${API_BASE_URL}/meus_pedidos/assinatura?email=${encodeURIComponent(clienteSelecionado.email)}`,
        { method: 'DELETE' }
      );
    }

    if (!resp.ok) {
      mostrarAlertaAssinatura(`Erro ao cancelar a assinatura (${resp.status}).`, 'erro');
      return;
    }

    mostrarAlertaAssinatura('Assinatura cancelada com sucesso.', 'sucesso');
    await carregarAssinatura(clienteSelecionado);
  } catch (err) {
    console.error('Erro ao cancelar assinatura:', err);
    mostrarAlertaAssinatura('Erro de conexão ao cancelar a assinatura.', 'erro');
  }
}

function agruparIngressosPorSessao(ingressos) {
  const mapa = new Map();

  ingressos.forEach((ing) => {
    const chave = `${ing.dia}|${ing.horario}|${ing.id_sala}|${ing.titulo || ''}`;
    if (!mapa.has(chave)) {
      mapa.set(chave, {
        chave,
        titulo: ing.titulo || 'Sessão',
        dia: ing.dia,
        horario: ing.horario,
        id_sala: ing.id_sala,
        formato_exibicao: ing.formato_exibicao || '2D',
        cinema: ing.cinema || 'Big Screen',
        ingressos: []
      });
    }
    mapa.get(chave).ingressos.push(ing);
  });

  return Array.from(mapa.values());
}

async function carregarIngressos(cliente) {
  listaIngressosEl.innerHTML = '<p class="text-muted">Carregando ingressos...</p>';

  try {
    const params = new URLSearchParams();
    if (cliente.cpf) params.set('cpf', cliente.cpf);
    else if (cliente.email) params.set('email', cliente.email);

    const tuplas = await apiGet(`/cliente/historico?${params.toString()}`);
    const ingressos = (Array.isArray(tuplas) ? tuplas : []).map((t) =>
      Array.isArray(t)
        ? {
            id_ingresso: t[0],
            preco: t[1],
            categoria: t[2],
            numero_assento: t[3],
            dia: t[4],
            horario: t[5],
            id_sala: t[6],
            titulo: t[7],
            ativo: t[8],
            id_compra: t[9],
            formato_exibicao: t[10],
            cinema: t[11]
          }
        : t
    );

    contadorIngressosEl.textContent = String(ingressos.length);

    if (ingressos.length === 0) {
      listaIngressosEl.innerHTML = '<p class="text-muted">Este cliente não possui ingressos.</p>';
      return;
    }

    const sessoes = agruparIngressosPorSessao(ingressos);

    listaIngressosEl.innerHTML = sessoes
      .map((sessao) => {
        const assentosResumo = sessao.ingressos.map((i) => i.numero_assento).join(', ');
        const totalSessao = sessao.ingressos.reduce((acc, i) => acc + parseNumeroSeguro(i.preco, 0), 0);
        const qtd = sessao.ingressos.length;

        const subitensHtml = sessao.ingressos
          .map(
            (ing) => `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; padding:0.7rem 0.9rem; border-radius:8px; background:rgba(255,255,255,0.03); border:1px solid var(--lounge-border); margin-top:0.55rem;">
              <div>
                <div class="item-linha__titulo">
                  Assento ${escapar(ing.numero_assento)} · ${escapar(ing.categoria || 'Inteira')}
                </div>
                <div class="item-linha__sub">
                  Pedido #${escapar(ing.id_compra || '-')}
                </div>
              </div>
              <div class="item-linha__acoes">
                <span class="preco-destaque">${formatarMoeda(ing.preco)}</span>
                <button
                  type="button"
                  class="btn btn--sm btn-perigo btn-cancelar-ingresso"
                  data-id="${escapar(ing.id_ingresso)}"
                >
                  Cancelar / Devolver
                </button>
              </div>
            </div>
          `
          )
          .join('');

        return `
          <div class="item-linha sessao-agrupada" style="flex-direction:column; align-items:stretch; cursor:pointer;">
            <div class="sessao-agrupada__topo" style="display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap;">
              <div>
                <div class="item-linha__titulo">
                  <span class="qtd-pill">${qtd}x</span>
                  ${escapar(sessao.titulo)}
                </div>
                <div class="item-linha__sub">
                  ${escapar(sessao.cinema)} · Sala ${escapar(sessao.id_sala)} (${escapar(sessao.formato_exibicao)}) · ${escapar(formatarDataBR(sessao.dia))} às ${escapar(formatarHora(sessao.horario))}
                </div>
                <div class="item-linha__sub">
                  Assentos: <strong>${escapar(assentosResumo)}</strong>
                </div>
              </div>

              <div class="item-linha__acoes">
                <span class="preco-destaque">${formatarMoeda(totalSessao)}</span>
                <span class="sessao-toggle-label item-linha__sub" style="margin-top:0;">Ver ingressos ▾</span>
              </div>
            </div>

            <div class="sessao-agrupada__itens" style="display:none; margin-top:0.75rem; padding-top:0.65rem; border-top:1px solid var(--lounge-border); cursor:default;">
              ${subitensHtml}
            </div>
          </div>
        `;
      })
      .join('');

    listaIngressosEl.querySelectorAll('.sessao-agrupada').forEach((card) => {
      const boxItens = card.querySelector('.sessao-agrupada__itens');
      const labelToggle = card.querySelector('.sessao-toggle-label');

      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-cancelar-ingresso') || e.target.closest('.sessao-agrupada__itens')) {
          return;
        }
        const aberto = boxItens.style.display === 'block';
        boxItens.style.display = aberto ? 'none' : 'block';
        if (labelToggle) {
          labelToggle.textContent = aberto ? 'Ver ingressos ▾' : 'Ocultar ingressos ▴';
        }
      });
    });

    listaIngressosEl.querySelectorAll('.btn-cancelar-ingresso').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!confirm('Deseja cancelar/devolver este ingresso e liberar o assento?')) return;

        const resp = await fetch(
          `${API_BASE_URL}/ingresso?id_ingresso=${encodeURIComponent(btn.dataset.id)}`,
          { method: 'DELETE' }
        );

        if (!resp.ok) {
          alert('Erro ao cancelar o ingresso.');
          return;
        }

        await carregarIngressos(cliente);
      });
    });
  } catch (err) {
    console.error('Erro ao carregar ingressos do cliente:', err);
    listaIngressosEl.innerHTML = '<p class="text-muted">Erro ao carregar ingressos.</p>';
  }
}

function normalizarItemPedido(pp) {
  if (!Array.isArray(pp)) {
    // Procura explicitamente apenas chaves de quantidade (nunca pega "700ml" do nome)
    const brutaQtd = pp.quantidade ?? pp.qtd ?? pp.qtde ?? pp.quant ?? 1;
    const qtdNum = Number(brutaQtd);
    return {
      id_compra: Number(pp.id_compra ?? pp.compra_id ?? 0),
      id_prod: Number(pp.id_prod ?? pp.id_produto ?? pp.prod_id ?? 0),
      quantidade: Number.isFinite(qtdNum) && qtdNum > 0 ? qtdNum : 1,
      combo: pp.num_combo ?? pp.codigo_combo ?? null
    };
  }

  const qtdNum = Number(pp[2]);
  return {
    id_compra: Number(pp[0] ?? 0),
    id_prod: Number(pp[1] ?? 0),
    quantidade: Number.isFinite(qtdNum) && qtdNum > 0 ? qtdNum : 1,
    combo: null
  };
}

function limparNomeProduto(nomeBruto) {
  return String(nomeBruto || '')
    .replace(/^nanx\s*/i, '')
    .trim();
}

async function carregarProdutosComprados(cliente) {
  listaProdutosCompradosEl.innerHTML = '<p class="text-muted">Carregando produtos comprados...</p>';

  try {
    const [resPedidos, resPedidoProdutos, resProdutos] = await Promise.all([
      apiGet('/pedido').catch(() => []),
      apiGet('/pedido_produto').catch(() => []),
      apiGet('/bomboniere').catch(() => [])
    ]);

    const cpfAlvo = normalizarCpf(cliente.cpf);
    const pedidosCliente = (Array.isArray(resPedidos) ? resPedidos : [])
      .map((p) =>
        Array.isArray(p)
          ? {
              id_compra: parseNumeroSeguro(p[0], 0),
              valor: parseNumeroSeguro(p[1], 0),
              cpf_cliente: String(p[2] || ''),
              nf_pagamento: String(p[3] || '')
            }
          : {
              id_compra: parseNumeroSeguro(p.id_compra, 0),
              valor: parseNumeroSeguro(p.valor, 0),
              cpf_cliente: String(p.cpf_cliente || ''),
              nf_pagamento: String(p.nf_pagamento || '')
            }
      )
      .filter((p) => normalizarCpf(p.cpf_cliente) === cpfAlvo);

    const mapaPedidos = new Map(pedidosCliente.map((p) => [p.id_compra, p]));
    const mapaProdutos = new Map(
      (Array.isArray(resProdutos) ? resProdutos : []).map((prod) => {
        const obj = mapearProduto(prod);
        return [obj.id_prod, obj];
      })
    );

    const itensComprados = (Array.isArray(resPedidoProdutos) ? resPedidoProdutos : [])
      .map(normalizarItemPedido)
      .filter((item) => mapaPedidos.has(item.id_compra));

    contadorPedidosCompradosEl.textContent = String(itensComprados.length);

    if (itensComprados.length === 0) {
      listaProdutosCompradosEl.innerHTML =
        '<p class="text-muted">Nenhum produto de bomboniere comprado por este cliente.</p>';
      return;
    }

    // Conta quantos itens existem por pedido para ratear valor do pedido caso preço do catálogo venha zerado
    const contagemPorPedido = new Map();
    itensComprados.forEach((it) => {
      contagemPorPedido.set(it.id_compra, (contagemPorPedido.get(it.id_compra) || 0) + it.quantidade);
    });

    listaProdutosCompradosEl.innerHTML = itensComprados
      .map((item) => {
        const prod = mapaProdutos.get(item.id_prod);
        const pedidoPai = mapaPedidos.get(item.id_compra);

        const nomeLimpo = limparNomeProduto(prod?.nome) || `Produto #${item.id_prod}`;
        const tamanhoTxt = prod?.tamanho ? ` · ${prod.tamanho}` : '';

        // Só mostra "Combo #..." se vier explicitamente num campo `combo` ou se houver número logo após "Combo" sem ser preço
        const matchComboTexto = nomeLimpo.match(/\bcombo\s*(?:n[º°o.]?\s*|#\s*)?(\d+)\b/i);
        const comboValor = item.combo || (matchComboTexto ? matchComboTexto[1] : null);
        const comboTag = comboValor ? ` · Combo #${escapar(comboValor)}` : '';

        // Valor unitário: prioriza catálogo; se vier 0, tenta derivar do valor do pedido
        let valorUnitario = parseNumeroSeguro(prod?.valor, 0);
        if (valorUnitario <= 0 && pedidoPai && parseNumeroSeguro(pedidoPai.valor, 0) > 0) {
          const totalQtdPedido = contagemPorPedido.get(item.id_compra) || 1;
          valorUnitario = parseNumeroSeguro(pedidoPai.valor, 0) / totalQtdPedido;
        }

        const subtotal = valorUnitario * item.quantidade;

        return `
          <div class="item-linha">
            <div>
              <div class="item-linha__titulo">
                <span class="qtd-pill">${item.quantidade}x</span>
                <span>${escapar(nomeLimpo)}${escapar(tamanhoTxt)}</span>
              </div>
              <div class="item-linha__sub">
                Pedido #${item.id_compra}${comboTag} · Unitário: ${formatarMoeda(valorUnitario)}
              </div>
            </div>
            <div class="item-linha__acoes">
              <span class="preco-destaque">${formatarMoeda(subtotal)}</span>
              <button
                type="button"
                class="btn btn--sm btn-perigo btn-remover-pedido"
                data-id-compra="${item.id_compra}"
              >
                Cancelar Pedido
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    listaProdutosCompradosEl.querySelectorAll('.btn-remover-pedido').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idCompra = btn.dataset.idCompra;
        if (!confirm(`Deseja cancelar/remover o pedido #${idCompra}?`)) return;

        const resp = await fetch(
          `${API_BASE_URL}/pedido?id_compra=${encodeURIComponent(idCompra)}`,
          { method: 'DELETE' }
        );

        if (!resp.ok) {
          alert('Não foi possível cancelar o pedido no servidor.');
          return;
        }

        await carregarProdutosComprados(cliente);
      });
    });
  } catch (err) {
    console.error('Erro ao carregar produtos comprados:', err);
    listaProdutosCompradosEl.innerHTML = '<p class="text-muted">Erro ao carregar pedidos.</p>';
  }
}

formBusca?.addEventListener('submit', (e) => {
  e.preventDefault();
  const termo = termoBuscaEl?.value || '';
  if (!termo.trim()) {
    feedbackBuscaEl.textContent = 'Digite um nome ou CPF para pesquisar.';
    return;
  }
  buscarClientes(tipoBuscaEl.value, termo);
});

formAssinaturaEl?.addEventListener('submit', salvarOuAlterarAssinaturaCliente);
btnCancelarAssinaturaEl?.addEventListener('click', cancelarAssinaturaCliente);

carregarCatalogoClubes();