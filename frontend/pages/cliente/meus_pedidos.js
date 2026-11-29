import { API_BASE_URL, apiGet } from '../services/api.js';

const usuario = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');
const isFuncionario =
  usuario &&
  (usuario.tipo === 'funcionario' ||
    usuario.tipo === 'gerente' ||
    Boolean(usuario.funcao));

if (!usuario) {
  window.location.href = '../auth/login.html';
} else if (isFuncionario) {
  window.location.href = '../funcionario/dashboard.html';
} else {
  const listaAtivosEl = document.getElementById('lista-ingressos-ativos');
  const listaHistoricoEl = document.getElementById('lista-ingressos-historico');
  const badgeAtivosEl = document.getElementById('badge-ativos');
  const badgeHistoricoEl = document.getElementById('badge-historico');

  function escaparTexto(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
  }

  function normalizarCpf(cpf) {
    return String(cpf || '').replace(/\D/g, '');
  }

  function formatarDataBR(diaStr) {
    const str = String(diaStr || '').trim().slice(0, 10);
    const parts = str.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return str;
  }

  function formatarHorario(horarioStr) {
    const str = String(horarioStr || '').trim();
    const match = str.match(/(\d{1,2}:\d{2})/);
    if (match) {
      const [h, m] = match[1].split(':');
      return `${h.padStart(2, '0')}:${m}`;
    }
    return str.slice(0, 5);
  }

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

  function parseDataHoraSessao(diaStr, horarioStr) {
    const dataLimpa = String(diaStr || '').trim().slice(0, 10);
    const matchData = dataLimpa.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!matchData) return null;

    const ano = Number(matchData[1]);
    const mes = Number(matchData[2]) - 1;
    const dia = Number(matchData[3]);

    const horaLimpa = String(horarioStr || '00:00:00').trim();
    const matchHora = horaLimpa.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    const horas = matchHora ? Number(matchHora[1]) : 0;
    const minutos = matchHora ? Number(matchHora[2]) : 0;
    const segundos = matchHora && matchHora[3] ? Number(matchHora[3]) : 0;

    return new Date(ano, mes, dia, horas, minutos, segundos);
  }

  function isIngressoAtivo(ingresso) {
    const dataSessao = parseDataHoraSessao(ingresso?.dia, ingresso?.horario);
    if (dataSessao && !Number.isNaN(dataSessao.getTime())) {
      return dataSessao.getTime() >= Date.now();
    }

    const valorAtivo = ingresso?.ativo;
    return (
      valorAtivo === true ||
      valorAtivo === 'True' ||
      valorAtivo === 'true' ||
      valorAtivo === 1
    );
  }

  // =========================================================
  // 1. AGRUPAMENTO POR SESSÃO (ATIVAS E HISTÓRICO)
  // =========================================================
  function agruparPorSessao(ingressos) {
    const mapa = new Map();

    ingressos.forEach((ing) => {
      const chave = `${ing.dia}|${ing.horario}|${ing.id_sala}|${ing.titulo}`;
      if (!mapa.has(chave)) {
        mapa.set(chave, {
          chave,
          titulo: ing.titulo,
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

  function criarCardSessao(sessao, isAtivo) {
    const dataFmt = formatarDataBR(sessao.dia);
    const horaFmt = formatarHorario(sessao.horario);
    const qtd = sessao.ingressos.length;
    const assentosResumo = sessao.ingressos.map((i) => i.numero_assento).join(', ');

    const itensIngressosHtml = sessao.ingressos
      .map(
        (i) => `
        <div class="ingresso-subitem" style="display:flex; justify-content:space-between; align-items:center; gap:1rem; padding:0.85rem 1rem; border-radius:10px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); margin-top:0.65rem;">
          <div>
            <div style="font-weight:700; color:#fff; font-size:0.95rem;">
              Assento ${escaparTexto(i.numero_assento)} · <span style="color:#f59e0b;">${escaparTexto(i.categoria)}</span>
            </div>
            <div style="font-size:0.85rem; color:#9ca3af; margin-top:0.2rem;">
              Pedido #${escaparTexto(i.id_compra || '-')} · Valor pago: <strong>${formatarMoeda(i.preco)}</strong>
            </div>
          </div>
          ${
            isAtivo
              ? `<button type="button" class="btn-remover-ingresso" data-id="${i.id_ingresso}">Cancelar Ingresso</button>`
              : `<span style="font-size:0.8rem; color:#9ca3af; font-weight:600;">Concluído</span>`
          }
        </div>
      `
      )
      .join('');

    return `
      <div class="ingresso-card sessao-grupo-card ${isAtivo ? '' : 'ingresso-card--historico'}" style="flex-direction:column; align-items:stretch; cursor:pointer; transition:border-color 0.2s;">
        <div class="sessao-grupo-header" style="display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap;">
          <div class="ingresso-card__principal">
            <div class="ingresso-card__topo">
              <span class="ingresso-card__titulo">${escaparTexto(sessao.titulo)}</span>
              <span class="status-pill ${isAtivo ? 'status-pill--ativo' : 'status-pill--usado'}">
                ${isAtivo ? 'Sessão Ativa' : 'Utilizado / Encerrado'}
              </span>
            </div>
            <div class="ingresso-card__detalhes">
              📍 ${escaparTexto(sessao.cinema)} · Sala ${escaparTexto(sessao.id_sala)} (${escaparTexto(sessao.formato_exibicao)}) · 📅 ${escaparTexto(dataFmt)} às ${escaparTexto(horaFmt)}
            </div>
            <div class="ingresso-card__meta">
              Assentos: <strong>${escaparTexto(assentosResumo)}</strong>
            </div>
          </div>

          <div class="ingresso-card__acoes" style="display:flex; align-items:center; gap:0.75rem;">
            <span class="assento-tag">${qtd} ${qtd === 1 ? 'ingresso' : 'ingressos'}</span>
            <span class="sessao-seta" style="color:#9ca3af; font-size:0.85rem; font-weight:600;">Ver ingressos ▾</span>
          </div>
        </div>

        <div class="sessao-grupo-lista" style="display:none; margin-top:1rem; padding-top:0.75rem; border-top:1px solid rgba(255,255,255,0.08); cursor:default;">
          ${itensIngressosHtml}
        </div>
      </div>
    `;
  }

  function vincularEventosExpandir(containerEl) {
    containerEl.querySelectorAll('.sessao-grupo-card').forEach((card) => {
      const listaInterna = card.querySelector('.sessao-grupo-lista');
      const seta = card.querySelector('.sessao-seta');

      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-remover-ingresso') || e.target.closest('.sessao-grupo-lista')) {
          return;
        }
        const aberto = listaInterna.style.display === 'block';
        listaInterna.style.display = aberto ? 'none' : 'block';
        seta.textContent = aberto ? 'Ver ingressos ▾' : 'Ocultar ingressos ▴';
      });
    });
  }

  function renderIngressos(ingressos = []) {
    const ativos = ingressos.filter((i) => isIngressoAtivo(i));
    const historico = ingressos.filter((i) => !isIngressoAtivo(i));

    const sessoesAtivas = agruparPorSessao(ativos);
    const sessoesHistorico = agruparPorSessao(historico);

    badgeAtivosEl.textContent = String(ativos.length);
    badgeHistoricoEl.textContent = String(historico.length);

    if (sessoesAtivas.length === 0) {
      listaAtivosEl.innerHTML =
        '<p class="texto-vazio">Você não possui ingressos para sessões futuras no momento.</p>';
    } else {
      listaAtivosEl.innerHTML = sessoesAtivas.map((s) => criarCardSessao(s, true)).join('');
      vincularEventosExpandir(listaAtivosEl);
    }

    if (sessoesHistorico.length === 0) {
      listaHistoricoEl.innerHTML =
        '<p class="texto-vazio">Nenhum ingresso utilizado registrado no seu histórico ainda.</p>';
    } else {
      listaHistoricoEl.innerHTML = sessoesHistorico.map((s) => criarCardSessao(s, false)).join('');
      vincularEventosExpandir(listaHistoricoEl);
    }

    listaAtivosEl.querySelectorAll('button[data-id]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!confirm('Deseja realmente cancelar este ingresso? O assento será liberado.')) return;

        const resp = await fetch(
          `${API_BASE_URL}/ingresso?id_ingresso=${encodeURIComponent(btn.dataset.id)}`,
          { method: 'DELETE' }
        );

        if (!resp.ok) {
          alert('Erro ao cancelar o ingresso.');
          return;
        }

        carregar();
      });
    });
  }

  // =========================================================
  // 2. HISTÓRICO DE PEDIDOS DA BOMBONIERE
  // =========================================================
  function garantirSecaoBomboniere() {
    let secao = document.getElementById('secao-bomboniere-pedidos');
    if (secao) return secao;

    const containerPai =
      listaHistoricoEl.closest('.secao-ingressos')?.parentElement || listaHistoricoEl.parentElement;
    secao = document.createElement('section');
    secao.id = 'secao-bomboniere-pedidos';
    secao.className = 'secao-ingressos';
    secao.style.marginTop = '2.5rem';
    secao.innerHTML = `
      <div class="secao-header" style="display:flex; align-items:center; gap:0.75rem; margin-bottom:1.25rem;">
        <h2 style="font-size:1.35rem; font-weight:700; color:#fff; margin:0;">🍿 Histórico de Pedidos (Bomboniere)</h2>
        <span id="badge-bomboniere" class="badge-contador">0</span>
      </div>
      <div id="lista-pedidos-bomboniere" class="lista-ingressos">
        <p class="texto-vazio">Carregando itens da bomboniere...</p>
      </div>
    `;
    containerPai.appendChild(secao);
    return secao;
  }

  function normalizarItemPedidoProduto(pp) {
    if (!Array.isArray(pp)) {
      return {
        id_compra: Number(pp.id_compra),
        id_prod: Number(pp.id_prod),
        nome: pp.nome || null,
        valor_unitario: pp.valor != null ? Number(pp.valor) : null,
        quantidade: Number(pp.quantidade || 1)
      };
    }

    if (pp.length === 3) {
      return {
        id_compra: Number(pp[0]),
        id_prod: Number(pp[1]),
        nome: null,
        valor_unitario: null,
        quantidade: Number(pp[2]) || 1
      };
    }

    const idCompra = Number(pp[0]);
    const idProd = Number(pp[1]);
    let nome = null;
    let valorUnitario = null;
    let quantidade = 1;

    const restante = pp.slice(2);
    const strIdx = restante.findIndex((v) => typeof v === 'string' && Number.isNaN(Number(v)));
    if (strIdx !== -1) {
      nome = restante[strIdx];
    }

    const numericos = restante
      .map((v) => Number(v))
      .filter((n) => !Number.isNaN(n));

    if (numericos.length >= 2) {
      quantidade = numericos[numericos.length - 1] || 1;
      valorUnitario = numericos[numericos.length - 2];
    } else if (numericos.length === 1) {
      quantidade = numericos[0] || 1;
    }

    return {
      id_compra: idCompra,
      id_prod: idProd,
      nome,
      valor_unitario: valorUnitario,
      quantidade
    };
  }

  async function carregarBomboniere() {
    garantirSecaoBomboniere();
    const listaBomboniereEl = document.getElementById('lista-pedidos-bomboniere');
    const badgeBomboniereEl = document.getElementById('badge-bomboniere');

    try {
      let cpfUsuario = usuario.cpf || '';
      if (!cpfUsuario && usuario.email) {
        const clientes = await apiGet(`/cliente?email=${encodeURIComponent(usuario.email)}`).catch(() => []);
        if (Array.isArray(clientes) && clientes.length > 0) {
          cpfUsuario = Array.isArray(clientes[0]) ? clientes[0][0] : clientes[0].cpf;
        }
      }

      const cpfLimpo = normalizarCpf(cpfUsuario);
      if (!cpfLimpo) {
        badgeBomboniereEl.textContent = '0';
        listaBomboniereEl.innerHTML = '<p class="texto-vazio">Nenhum pedido de bomboniere encontrado.</p>';
        return;
      }

      const [resPedidos, resPedidoProdutos, resProdutos, resPagamentos] = await Promise.all([
        apiGet('/pedido').catch(() => []),
        apiGet('/pedido_produto').catch(() => []),
        apiGet('/bomboniere').catch(() => []),
        apiGet('/pagamento').catch(() => [])
      ]);

      const todosPedidos = (Array.isArray(resPedidos) ? resPedidos : []).map((p) =>
        Array.isArray(p)
          ? {
              id_compra: Number(p[0]),
              valor: Number(p[1]),
              cpf_cliente: String(p[2] || ''),
              nf_pagamento: String(p[3] || '')
            }
          : {
              id_compra: Number(p.id_compra),
              valor: Number(p.valor),
              cpf_cliente: String(p.cpf_cliente || ''),
              nf_pagamento: String(p.nf_pagamento || '')
            }
      );

      const pedidosDoUsuario = todosPedidos.filter(
        (p) => normalizarCpf(p.cpf_cliente) === cpfLimpo
      );

      const mapaProdutos = new Map(
        (Array.isArray(resProdutos) ? resProdutos : []).map((prod) => {
          const obj = Array.isArray(prod)
            ? {
                id_prod: Number(prod[0]),
                nome: prod[1],
                valor: Number(prod[2]),
                descricao: prod[3],
                tamanho: prod[4]
              }
            : {
                ...prod,
                id_prod: Number(prod.id_prod),
                valor: Number(prod.valor)
              };
          return [obj.id_prod, obj];
        })
      );

      const mapaPagamentos = new Map(
        (Array.isArray(resPagamentos) ? resPagamentos : []).map((pag) => {
          const obj = Array.isArray(pag)
            ? { nf: String(pag[0]), data: pag[1], hora: pag[2], forma: pag[3] }
            : { ...pag, nf: String(pag.nf) };
          return [obj.nf, obj];
        })
      );

      const itensPorCompra = new Map();
      (Array.isArray(resPedidoProdutos) ? resPedidoProdutos : []).forEach((pp) => {
        const item = normalizarItemPedidoProduto(pp);
        if (!itensPorCompra.has(item.id_compra)) itensPorCompra.set(item.id_compra, []);
        itensPorCompra.get(item.id_compra).push(item);
      });

      const pedidosComBomboniere = pedidosDoUsuario
        .filter((p) => itensPorCompra.has(p.id_compra))
        .sort((a, b) => b.id_compra - a.id_compra);

      badgeBomboniereEl.textContent = String(pedidosComBomboniere.length);

      if (pedidosComBomboniere.length === 0) {
        listaBomboniereEl.innerHTML =
          '<p class="texto-vazio">Você ainda não realizou compras de pipoca, bebidas ou combos.</p>';
        return;
      }

      listaBomboniereEl.innerHTML = pedidosComBomboniere
        .map((ped) => {
          const itens = itensPorCompra.get(ped.id_compra) || [];
          const pag = mapaPagamentos.get(ped.nf_pagamento);
          const infoPagamento = pag
            ? `📅 ${formatarDataBR(pag.data)} às ${formatarHorario(pag.hora)} · Pagamento: ${escaparTexto(pag.forma)}`
            : `NF #${escaparTexto(ped.nf_pagamento)}`;

          let totalQuantidade = 0;
          let valorTotalBomboniere = 0;

          const linhasHtml = itens
            .map((it) => {
              const prod = mapaProdutos.get(it.id_prod);
              const nome = prod?.nome || it.nome || `Produto #${it.id_prod}`;
              const tamanho = prod?.tamanho ? ` (${prod.tamanho})` : '';
              const precoUnitario = prod?.valor != null ? Number(prod.valor) : Number(it.valor_unitario || 0);
              const qtd = Number(it.quantidade || 1);
              const subtotalItem = precoUnitario * qtd;

              totalQuantidade += qtd;
              valorTotalBomboniere += subtotalItem;

              return `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem; padding:0.6rem 0; border-bottom:1px solid rgba(255,255,255,0.06); font-size:0.93rem;">
                  <div>
                    <span style="color:#e5e7eb;">
                      <strong style="color:#f59e0b;">${qtd}x</strong> ${escaparTexto(nome)}${escaparTexto(tamanho)}
                    </span>
                    <div style="font-size:0.8rem; color:#9ca3af; margin-top:0.15rem;">
                      Valor unitário: ${formatarMoeda(precoUnitario)}
                    </div>
                  </div>
                  <span style="color:#fff; font-weight:700; white-space:nowrap;">${formatarMoeda(subtotalItem)}</span>
                </div>
              `;
            })
            .join('');

          const valorTotalExibir = valorTotalBomboniere > 0 ? valorTotalBomboniere : Number(ped.valor || 0);

          return `
            <div class="ingresso-card ingresso-card--historico" style="flex-direction:column; align-items:stretch;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.45rem; flex-wrap:wrap; gap:0.75rem;">
                <div>
                  <div style="display:flex; align-items:center; gap:0.65rem;">
                    <span class="ingresso-card__titulo" style="font-size:1.05rem;">Pedido #${escaparTexto(ped.id_compra)}</span>
                    <span class="status-pill status-pill--ativo">Bomboniere</span>
                  </div>
                  <div style="font-size:0.84rem; color:#9ca3af; margin-top:0.35rem;">
                    ${infoPagamento}
                  </div>
                </div>

                <div style="display:flex; flex-direction:column; align-items:flex-end; gap:0.35rem;">
                  <span class="assento-tag">Total de Itens: ${totalQuantidade}</span>
                  <span style="font-size:0.95rem; font-weight:700; color:#f59e0b;">
                    Valor Total: ${formatarMoeda(valorTotalExibir)}
                  </span>
                </div>
              </div>

              <div style="margin-top:0.35rem;">${linhasHtml}</div>
            </div>
          `;
        })
        .join('');
    } catch (err) {
      console.error('Erro ao carregar pedidos da bomboniere:', err);
      listaBomboniereEl.innerHTML = '<p class="texto-vazio">Não foi possível carregar os itens da bomboniere.</p>';
    }
  }

  // =========================================================
  // 3. INICIALIZAÇÃO
  // =========================================================
  async function carregar() {
    try {
      const params = new URLSearchParams();
      if (usuario.cpf) params.set('cpf', usuario.cpf);
      else if (usuario.email) params.set('email', usuario.email);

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

      renderIngressos(ingressos);
      await carregarBomboniere();
    } catch (err) {
      console.error('Erro ao carregar ingressos:', err);
      listaAtivosEl.innerHTML = '<p class="texto-vazio">Não foi possível carregar seus ingressos.</p>';
      listaHistoricoEl.innerHTML = '';
    }
  }

  carregar();
}