# Big Screen — Sistema de Gestão de Rede de Cinemas

Aplicação web para gestão de vendas de ingressos, bomboniere, clube de assinaturas, programação de sessões e administração de filiais.

---

## Requisitos

* **Python** 3.10 ou superior
* **PostgreSQL** 14 ou superior (rodando localmente)
* **Gerenciador de pacotes `pip`**
* **Servidor local para o front-end** (extensão *Live Server* do VS Code ou Python `http.server`)

---

## Preparação de Ambiente

### 1. Configurar o Banco de Dados
1. Crie um banco de dados no PostgreSQL (ex.: `bigscreen`).
2. Execute os scripts SQL de criação das tabelas (`banco.sql`) e povoamento inicial (`insercoes.sql`) disponíveis na pasta do projeto.
3. Verifique as credenciais de conexão no arquivo `servicos/database/conector.py` (ou no arquivo `.env`, caso utilize variáveis de ambiente).

### 2. Configurar o Back-end (Flask)
Acesse a pasta do back-end, crie e ative um ambiente virtual e instale as dependências:

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

**Linux / macOS:**
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

---

## Como Executar a Aplicação

### 1. Iniciar a API (Back-end)
Com o ambiente virtual ativado e dentro da pasta backend, execute o servidor Flask:

```bash
python main.py
```

### 2. Iniciar o Front-end
Abra a pasta `frontend` e sirva os arquivos estáticos por meio de um servidor HTTP local:

* **Via VS Code:** Clique com o botão direito em `frontend/index.html` e selecione **Open with Live Server**.
* **Via terminal:**
  ```bash
  cd frontend
  python -m http.server 5500
  ```

Acesse no navegador: `http://localhost:5500` (ou a porta exibida pelo Live Server).