import { API_BASE_URL } from '../services/api.js';
import { obterPlanoPendente, definirRetornoAssinatura } from '../services/clubeFluxo.js';

const form = document.getElementById('form-cadastro');
const inputNome = document.getElementById('nome');
const inputEmail = document.getElementById('email');
const inputCPF = document.getElementById('cpf');
const inputFuncao = document.getElementById('funcao');
const inputFilial = document.getElementById('id_cinema');

// Verifica se o usuário veio da tela de planos para assinar o clube
const params = new URLSearchParams(window.location.search);
const planoPendente = obterPlanoPendente();
const fluxoAssinatura = params.get('fluxo') === 'assinatura' || Boolean(planoPendente);

if (fluxoAssinatura) {
  // Garante que, após logar, o cliente vá para a tela de pagamento da assinatura
  definirRetornoAssinatura('../cliente/compra.html?fluxo=assinatura');

  // Insere um aviso no formulário mostrando o plano escolhido
  if (form && planoPendente && !document.getElementById('contexto-assinatura')) {
    const aviso = document.createElement('div');
    aviso.id = 'contexto-assinatura';
    aviso.className = 'assinatura-contexto';
    aviso.innerHTML = `
      <span>Plano selecionado: <strong>${planoPendente.nome}</strong></span>
      <span>Após criar a conta, você seguirá para o pagamento.</span>
    `;
    form.prepend(aviso);
  }
}

// Vê quando um cadastro foi feito
form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  // Enviando requisição POST
  try {
    const response = await fetch(`${API_BASE_URL}/cadastro`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tipo: document.querySelector('input[name="tipo"]:checked').value,
        nome: inputNome.value,
        email: inputEmail.value,
        cpf: inputCPF.value,
        funcao: inputFuncao.value,
        id_cinema: inputFilial.value,
      }),
    });

    if (!response.ok) {
      alert('Erro ao enviar a solicitação de cadastro.');
      return;
    }

    await response.json();

    // Se veio do fluxo de assinatura, mantém a flag na URL para o login
    window.location.href = fluxoAssinatura ? 'login.html?fluxo=assinatura' : 'login.html';
  } catch (erro) {
    alert('Erro ao enviar a solicitação de cadastro.');
  }
});