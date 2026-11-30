import { API_BASE_URL } from '../services/api.js';
import {
  obterPlanoPendente,
  definirRetornoAssinatura,
  consumirRetornoAssinatura,
} from '../services/clubeFluxo.js';

const form = document.getElementById('form-login');
const inputEmail = document.getElementById('email');
const inputSenha = document.getElementById('senha');
const linkCadastro = document.querySelector('.login__redirect');

// Verifica se o cliente veio do fluxo de assinatura
const params = new URLSearchParams(window.location.search);
const planoPendente = obterPlanoPendente();
const fluxoAssinatura = params.get('fluxo') === 'assinatura' || Boolean(planoPendente);

if (fluxoAssinatura) {
  definirRetornoAssinatura('../cliente/compra.html?fluxo=assinatura');

  if (form && planoPendente && !document.getElementById('contexto-assinatura-login')) {
    const aviso = document.createElement('div');
    aviso.id = 'contexto-assinatura-login';
    aviso.className = 'assinatura-contexto';
    aviso.innerHTML = `
      <span>Plano selecionado: <strong>${planoPendente.nome}</strong></span>
      <span>Entre na sua conta para concluir a assinatura.</span>
    `;
    form.prepend(aviso);
  }
}

// Vê quando um login foi feito
form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  // Enviando requisição POST
  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: inputEmail.value,
        senha: inputSenha.value,
      }),
    });

    if (!response.ok) {
      alert('Erro ao enviar a solicitação de login.');
      return;
    }

    const usuario = await response.json();
    localStorage.setItem('bigscreen_user', JSON.stringify(usuario));

    if (usuario.tipo === 'gerente' || usuario.tipo === 'funcionario') {
      sessionStorage.removeItem('bigscreen_redirect_after_login');
      window.location.href = '../funcionario/dashboard.html';
      return;
    }

    // Se havia uma assinatura aguardando login, segue direto para o pagamento
    const destinoAssinatura = consumirRetornoAssinatura();
    if (destinoAssinatura) {
      sessionStorage.removeItem('bigscreen_redirect_after_login');
      window.location.href = destinoAssinatura;
      return;
    }

    // Se havia um redirecionamento pendente (ex.: seleção de assentos -> compra.html)
    const destinoRedirecionamento = sessionStorage.getItem('bigscreen_redirect_after_login');
    if (destinoRedirecionamento) {
      sessionStorage.removeItem('bigscreen_redirect_after_login');
      window.location.href = destinoRedirecionamento;
      return;
    }

    window.location.href = '../cliente/filmes.html';
  } catch (erro) {
    alert('Erro ao enviar a solicitação de login.');
  }
});

linkCadastro?.addEventListener('click', () => {
  window.location.href = fluxoAssinatura ? 'cadastro.html?fluxo=assinatura' : 'cadastro.html';
});
