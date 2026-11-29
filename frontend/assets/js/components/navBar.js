import { API_BASE_URL } from '../services/api.js';
// [Assinatura] Importa funções para saber se o usuário veio da tela de planos
import { obterPlanoPendente, definirRetornoAssinatura } from '../services/clubeFluxo.js';

const form = document.getElementById('form-cadastro');
const inputNome = document.getElementById('nome');
const inputEmail = document.getElementById('email');
const inputCPF = document.getElementById('cpf');
const inputFuncao = document.getElementById('funcao');
const inputFilial = document.getElementById('id_cinema');

// [Assinatura] Checa se o cadastro começou a partir da escolha de um plano do clube
const params = new URLSearchParams(window.location.search);
const planoPendente = obterPlanoPendente();
const fluxoAssinatura = params.get('fluxo') === 'assinatura' || Boolean(planoPendente);

if (fluxoAssinatura) {
  // [Assinatura] Salva o caminho do pagamento para redirecionar assim que o usuário logar
  definirRetornoAssinatura('../cliente/compra.html?fluxo=assinatura');

  // [Assinatura] Mostra um aviso no topo do formulário lembrando qual plano foi escolhido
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

    // [Assinatura] Se veio do clube, mantém o parâmetro na URL do login; senão segue o fluxo normal
    window.location.href = fluxoAssinatura ? 'login.html?fluxo=assinatura' : 'login.html';
  } catch (erro) {
    alert('Erro ao enviar a solicitação de cadastro.');
  }
});