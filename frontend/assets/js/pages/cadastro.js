import { API_BASE_URL } from '../services/api.js';

const form = document.getElementById('form-cadastro');
const inputNome = document.getElementById('nome');
const inputEmail = document.getElementById('email');
const inputCPF = document.getElementById('cpf');
const inputFuncao = document.getElementById('funcao');
const inputFilial = document.getElementById('id_cinema');



// Vê quando um cadastro foi feito
form.addEventListener('submit', async (evento) => {
  evento.preventDefault();


  // Enviando requisição POST
  try {
    const response = await fetch(`${API_BASE_URL}/cadastro`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
    },
      body: JSON.stringify({
        tipo: document.querySelector('input[name="tipo"]:checked').value,
        nome: inputNome.value,
        email: inputEmail.value,
        cpf: inputCPF.value,
        funcao: inputFuncao.value,
        id_cinema: inputFilial.value
      }),
    });

    if (!response.ok) {
            alert('Erro ao enviar a solicitação de cadastro.');
        return;
        }


    const usuario = await response.json();
    window.location.href = 'login.html';
    
  } catch (erro) {
    alert('Erro ao enviar a solicitação de cadastro.');;
  } 
});

