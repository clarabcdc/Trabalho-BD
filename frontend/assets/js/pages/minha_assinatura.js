import { API_BASE_URL, apiGet } from '../services/api.js';

const usuario = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');

if (!usuario) {
  window.location.href = '../auth/login.html';
} else if (
  usuario.tipo === 'funcionario' ||
  usuario.tipo === 'gerente' ||
  Boolean(usuario.funcao)
) {
  window.location.href = '../funcionario/dashboard.html';
}

const resumoEl = document.getElementById('secao-resumo-plano');
const secaoCancelamentoEl = document.getElementById('secao-regras-cancelamento');
const conteudoCancelamentoEl = document.getElementById('conteudo-cancelamento');
const faturasEl = document.getElementById('lista-faturas-container');
const badgeTotalEl = document.getElementById('badge-total-pago');

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function normalizarLista(res, chave) {
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res[chave])) return res[chave];
  return [];
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function formatarDataBR(dataStr) {
  if (!dataStr) return '--/--/----';
  const limpa = String(dataStr).split('T')[0];
  const parts = limpa.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : limpa;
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

  return `${String(dia).padStart(2, '0')}/${String(proxMes + 1).padStart(2, '0')}/${proxAno}`;
}

async function carregarMinhaAssinatura() {
  try {
    let cpfReal = usuario.cpf || '';

    if (!cpfReal && usuario.email) {
      const resPessoas = await apiGet('/pessoa').catch(() => []);
      const pessoas = normalizarLista(resPessoas, 'pessoas').map((p) =>
        Array.isArray(p) ? { cpf: p[0], nome: p[1], email: p[2] } : p
      );
      const match = pessoas.find(
        (p) => String(p.email || '').toLowerCase() === String(usuario.email).toLowerCase()
      );
      if (match?.cpf) {
        cpfReal = match.cpf;
        usuario.cpf = cpfReal;
        localStorage.setItem('bigscreen_user', JSON.stringify(usuario));
      }
    }

    const queryParam = cpfReal
      ? `cpf=${encodeURIComponent(cpfReal)}`
      : `email=${encodeURIComponent(usuario.email || '')}`;

    const [resClientes, resClubes, resFaturas] = await Promise.all([
      apiGet(`/cliente/assinatura?${queryParam}`),
      apiGet('/clube').catch(() => []),
      apiGet(`/cliente/faturas?${queryParam}`).catch(() => []),
    ]);

    const listaClientes = Array.isArray(resClientes) ? resClientes : [];
    const rawCli = listaClientes[0];

    if (!rawCli) {
      resumoEl.innerHTML = '<p class="texto-carregando">Não foi possível localizar os dados do cliente.</p>';
      secaoCancelamentoEl.style.display = 'none';
      return;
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
      resumoEl.innerHTML = `
        <div class="resumo-topo">
          <div>
            <span class="resumo-plano-nome">Nenhum plano ativo no momento</span>
            <small style="color: #9ca3af;">
              ${
                statusLower === 'cancelado' || statusLower === 'cancelada'
                  ? 'Sua assinatura anterior foi cancelada. Reative quando quiser!'
                  : 'Assine o Clube Big Screen para ter benefícios exclusivos em todos os ingressos.'
              }
            </small>
          </div>
          <span class="status-pill status-pill--inativa">
            ${statusLower === 'cancelado' || statusLower === 'cancelada' ? 'Cancelada' : 'Inativa'}
          </span>
        </div>
        <div class="cancelamento-acoes">
          <a href="./clube.html" class="btn-primario-ass">Assinar um Plano Agora</a>
        </div>
      `;
      secaoCancelamentoEl.style.display = 'none';
      renderizarFaturas([], null, null, []);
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

    resumoEl.innerHTML = `
      <div class="resumo-topo">
        <div>
          <span class="resumo-plano-nome">Clube ${nomePlano}</span>
          <small style="color: #4ade80;">
            ✓ Assinatura ativa${valorMensalAtual !== null ? ` · ${formatarMoeda(valorMensalAtual)}/mês` : ''}
          </small>
        </div>
        <span class="status-pill status-pill--ativa">Ativa</span>
      </div>

      <div class="resumo-grade">
        <div class="resumo-caixa">
          <span>Assinante desde</span>
          <strong>${formatarDataBR(cliente.data_ass)}</strong>
        </div>
        <div class="resumo-caixa">
          <span>Tempo de assinatura</span>
          <strong>${tempoAssinatura}</strong>
        </div>
        <div class="resumo-caixa">
          <span>Próxima cobrança</span>
          <strong>${proximaCobranca}</strong>
        </div>
        <div class="resumo-caixa">
          <span>Valor mensal vigente</span>
          <strong>${valorMensalAtual !== null ? formatarMoeda(valorMensalAtual) : 'Conforme plano'}</strong>
        </div>
      </div>
    `;

    secaoCancelamentoEl.style.display = 'block';
    conteudoCancelamentoEl.innerHTML = `
      <div class="cancelamento-box">
        <div class="cancelamento-info">
          <strong style="color: #4ade80;">✓ Elegível para cancelamento imediato</strong>
          <p>Sem multa contratual. Ao cancelar, seu acesso aos descontos do clube é encerrado imediatamente, mantendo seu histórico de faturas.</p>
        </div>
        <div class="cancelamento-acoes">
          <a href="./clube.html" class="btn-secundario-ass">Trocar de Plano</a>
          <button type="button" id="btn-cancelar-plano" class="btn-perigo-ass">Cancelar Assinatura</button>
        </div>
      </div>
    `;

    document.getElementById('btn-cancelar-plano')?.addEventListener('click', async () => {
      if (!confirm('Tem certeza que deseja cancelar sua assinatura do Clube Big Screen?')) return;

      const resp = await fetch(`${API_BASE_URL}/cliente/cancelar`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cpf: cliente.cpf }),
      });

      if (!resp.ok) {
        alert('Não foi possível cancelar a assinatura no momento.');
        return;
      }

      await carregarMinhaAssinatura();
    });

    const faturasReais = (Array.isArray(resFaturas) ? resFaturas : []).map((f) =>
      Array.isArray(f)
        ? {
            nf: f[4],
            data: f[5],
            mes: Number(f[7]),
            ano: Number(f[8]),
            forma: f[9],
            valor: Number(f[10]),
            plano: f[12],
          }
        : f
    );

    renderizarFaturas(faturasReais, cliente, nomePlano, mensalidades);
  } catch (err) {
    console.error(err);
    resumoEl.innerHTML =
      '<p class="texto-carregando">Não foi possível carregar os detalhes da assinatura.</p>';
    secaoCancelamentoEl.style.display = 'none';
  }
}

function renderizarFaturas(faturasReais, cliente, nomePlano, mensalidades) {
  let lista = [...faturasReais];

  if (!lista.length && cliente?.data_ass && mensalidades.length) {
    const [anoIni, mesIni, diaIni] = String(cliente.data_ass).split('T')[0].split('-').map(Number);
    const hoje = new Date();
    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth() + 1;

    lista = mensalidades
      .filter((m) => {
        const aposInicio = m.ano > anoIni || (m.ano === anoIni && m.mes >= mesIni);
        const ateHoje = m.ano < anoAtual || (m.ano === anoAtual && m.mes <= mesAtual);
        return aposInicio && ateHoje;
      })
      .map((m) => ({
        nf: `MENS-${m.cod_clube}-${String(m.mes).padStart(2, '0')}${m.ano}`,
        data: `${m.ano}-${String(m.mes).padStart(2, '0')}-${String(Math.min(diaIni || 1, 28)).padStart(2, '0')}`,
        mes: m.mes,
        ano: m.ano,
        forma: 'Mensalidade Clube',
        valor: m.valor,
        plano: nomePlano,
      }));
  }

  if (!lista.length) {
    badgeTotalEl.style.display = 'none';
    faturasEl.innerHTML =
      '<p class="texto-carregando">Nenhuma mensalidade paga encontrada até o momento.</p>';
    return;
  }

  const totalPago = lista.reduce((acc, f) => acc + Number(f.valor || 0), 0);
  badgeTotalEl.textContent = `Total pago: ${formatarMoeda(totalPago)} (${lista.length} fatura${lista.length > 1 ? 's' : ''})`;
  badgeTotalEl.style.display = 'inline-block';

  const linhas = lista
    .map((f) => {
      const ref = f.mes && f.ano ? `${MESES[Number(f.mes) - 1] || f.mes}/${f.ano}` : '--';
      return `
        <tr>
          <td><strong>${ref}</strong></td>
          <td>Clube ${f.plano || nomePlano || 'Big Screen'}</td>
          <td>${formatarDataBR(f.data)}</td>
          <td>${f.forma || '-'}</td>
          <td><code style="color: #9ca3af;">${f.nf || '-'}</code></td>
          <td><strong>${formatarMoeda(f.valor)}</strong></td>
          <td><span class="fatura-paga">✓ Paga</span></td>
        </tr>
      `;
    })
    .join('');

  faturasEl.innerHTML = `
    <table class="tabela-faturas">
      <thead>
        <tr>
          <th>Referência</th>
          <th>Plano</th>
          <th>Data Pagamento</th>
          <th>Forma</th>
          <th>Nota Fiscal</th>
          <th>Valor</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>${linhas}</tbody>
    </table>
  `;
}

carregarMinhaAssinatura();