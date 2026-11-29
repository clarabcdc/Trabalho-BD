import { API_BASE_URL } from '../services/api.js';

const divAssinatura = document.getElementById('assinatura');
const divIngressos = document.getElementById('ingressos');

function addDiv(texto) {
  const div = document.createElement('div');
  if(texto){
    div.textContent = texto
  }
   else{
    div.textContent = '';
   }
  return div.innerHTML;
}

function renderAssinatura(email, assinatura) {
  if (!assinatura) {
    divAssinatura.innerHTML = '<p>Você não tem assinatura.</p>';
    return;
  }
  divAssinatura.innerHTML = `
    <p><strong>Clube:</strong> ${addDiv(assinatura.clube ?? 'nenhum')}</p>
    <p><strong>Desde:</strong> ${addDiv(assinatura.data_ass)}</p>
    <p><strong>Status:</strong> ${addDiv(assinatura.status)}</p>
    <button id="btn-cancelar">Cancelar assinatura</button>
  `;

  document.getElementById('btn-cancelar').addEventListener('click', async () => {
    if (!confirm('Cancelar sua assinatura?')) return;
    const resp = await fetch(`${API_BASE_URL}/meus_pedidos/assinatura?email=${encodeURIComponent(email)}`, { method: 'DELETE' });
    alert("Erro ao cancelar a assinatura");
    carregar(email);
  });
}

function renderIngressos(email, ingressos) {
  if (!ingressos.length) {
    divIngressos.innerHTML = '<p style = "padding-bottom: 20px">Você não tem ingressos.</p>';
    return;
  }
  divIngressos.innerHTML = ingressos.map(i => `
    <div class="ingresso card">
      <div>
        <strong>${addDiv(i.titulo)}</strong><br>
        ${addDiv(i.cinema)} · ${addDiv(i.formato_exibicao)} · Assento ${addDiv(i.numero_assento)}<br>
        ${addDiv(i.dia)} às ${addDiv(i.horario)} · ${addDiv(i.categoria)} · R$ ${addDiv(i.preco)}
      </div>
      <button data-id="${i.id_ingresso}">Remover</button>
    </div>
  `).join('');

  divIngressos.querySelectorAll('button[data-id]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Remover este ingresso?')) return;
      const resp = await fetch(`${API_BASE_URL}/meus_pedidos/ingresso/${btn.dataset.id}?email=${encodeURIComponent(email)}`, { method: 'DELETE' });
      if (!resp.ok) alert("Erro ao remover o ingresso");
      carregar(email);
    });
  });
}

async function carregar(email) {
  const resp = await fetch(`${API_BASE_URL}/meus_pedidos?email=${encodeURIComponent(email)}`);
  if (!resp.ok) {
    alert('Não foi possível carregar seus dados.');
    return;
  }
  const dados = await resp.json();
  renderAssinatura(email, dados.assinatura);
  renderIngressos(email, dados.ingressos);
}

function iniciar() {
  const usuario = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');
  if (!usuario) {
    alert('Faça login para ver seus pedidos.');
    window.location.href = '../auth/login.html';
    return;
  }
  carregar(usuario.email);
}

iniciar();
