-- ==========================================
-- 1. ENTIDADES INDEPENDENTES E HERANÇA
-- ==========================================

CREATE TABLE pessoa (
    cpf VARCHAR(14) PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL
);

CREATE TABLE clube (
    cod SERIAL PRIMARY KEY,
    tipo VARCHAR(50) NOT NULL
);

CREATE TABLE cliente (
    cpf VARCHAR(14) PRIMARY KEY,
    cod_clube INT UNIQUE,
    status_assinatura VARCHAR(30),
    data_ass DATE,
    FOREIGN KEY (cpf) REFERENCES pessoa(cpf) ON DELETE CASCADE,
    FOREIGN KEY (cod_clube) REFERENCES clube(cod)
);

-- Entidade Fraca: Mensalidade (depende de Clube)
CREATE TABLE mensalidade (
    cod_clube INT NOT NULL,
    mes INT NOT NULL CHECK (mes BETWEEN 1 AND 12),
    ano INT NOT NULL,
    valor NUMERIC(10, 2) NOT NULL,
    PRIMARY KEY (cod_clube, mes, ano),
    FOREIGN KEY (cod_clube) REFERENCES clube(cod) ON DELETE CASCADE
);

-- ==========================================
-- 2. ESTRUTURA FÍSICA DO CINEMA E EQUIPE
-- ==========================================

CREATE TABLE cinema (
    id_cinema SERIAL PRIMARY KEY,
    localizacao VARCHAR(100) NOT NULL
);

CREATE TABLE funcionario (
    cpf VARCHAR(14) PRIMARY KEY,
    funcao VARCHAR(80) NOT NULL,
    id_cinema INT NOT NULL,
    FOREIGN KEY (cpf) REFERENCES pessoa(cpf) ON DELETE CASCADE,
    FOREIGN KEY (id_cinema) REFERENCES cinema(id_cinema)
);

CREATE TABLE sala (
    id_sala SERIAL PRIMARY KEY,
    num_assentos INT NOT NULL,
    formato_exibicao VARCHAR(10),
    id_cinema INT NOT NULL,
    FOREIGN KEY (id_cinema) REFERENCES cinema(id_cinema) ON DELETE CASCADE
);

-- Entidade Fraca: Assento (depende de Sala)
CREATE TABLE assento (
    id_sala INT NOT NULL,
    numero VARCHAR(10) NOT NULL,
    PRIMARY KEY (id_sala, numero),
    FOREIGN KEY (id_sala) REFERENCES sala(id_sala) ON DELETE CASCADE
);

-- ==========================================
-- 3. FILMES E SESSÕES
-- ==========================================

CREATE TABLE filme (
    id_filme SERIAL PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    genero VARCHAR(100) NOT NULL,
    classificacao VARCHAR(10) NOT NULL,
    ano INT NOT NULL,
    duracao VARCHAR(20) NOT NULL,
    sinopse TEXT NOT NULL,
    poster VARCHAR(255) NOT NULL,
    audio VARCHAR(50) NOT NULL,
    legenda VARCHAR(50)
);

-- Entidade Fraca: Sessão (depende de Sala + relaciona com Filme)
CREATE TABLE sessao (
    dia DATE NOT NULL,
    horario TIME NOT NULL,
    id_sala INT NOT NULL,
    id_filme INT NOT NULL,
    PRIMARY KEY (dia, horario, id_sala),
    FOREIGN KEY (id_sala) REFERENCES sala(id_sala) ON DELETE CASCADE,
    FOREIGN KEY (id_filme) REFERENCES filme(id_filme)
);

-- ==========================================
-- 4. PEDIDOS, PAGAMENTOS, INGRESSOS E BOMBONIERE
-- ==========================================

CREATE TABLE pagamento (
    nf VARCHAR(50) PRIMARY KEY,
    data DATE NOT NULL,
    hora TIME NOT NULL,
    forma VARCHAR(30) NOT NULL
);

CREATE TABLE pedido (
    id_compra SERIAL PRIMARY KEY,
    valor NUMERIC(10, 2) NOT NULL,
    cpf_cliente VARCHAR(14) NOT NULL,
    nf_pagamento VARCHAR(50) NOT NULL,
    FOREIGN KEY (cpf_cliente) REFERENCES cliente(cpf),
    FOREIGN KEY (nf_pagamento) REFERENCES pagamento(nf)
);

CREATE TABLE produto_bomboniere (
    id_prod SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    valor NUMERIC(10, 2) NOT NULL
);

-- Relacionamento N:N (Inclui) entre Pedido e Produto Bomboniere
CREATE TABLE pedido_produto (
    id_compra INT NOT NULL,
    id_prod INT NOT NULL,
    quantidade INT NOT NULL CHECK (quantidade > 0),
    PRIMARY KEY (id_compra, id_prod),
    FOREIGN KEY (id_compra) REFERENCES pedido(id_compra) ON DELETE CASCADE,
    FOREIGN KEY (id_prod) REFERENCES produto_bomboniere(id_prod)
);

CREATE TABLE ingresso (
    id_ingresso SERIAL PRIMARY KEY,
    preco NUMERIC(10, 2) NOT NULL,
    categoria VARCHAR(30) NOT NULL,
    id_compra INT NOT NULL,
    dia DATE NOT NULL,
    horario TIME NOT NULL,
    id_sala INT NOT NULL,
    numero_assento VARCHAR(10) NOT NULL,
    FOREIGN KEY (id_compra) REFERENCES pedido(id_compra) ON DELETE CASCADE,
    FOREIGN KEY (dia, horario, id_sala) REFERENCES sessao(dia, horario, id_sala),
    FOREIGN KEY (id_sala, numero_assento) REFERENCES assento(id_sala, numero),
    -- Garante que o mesmo assento não seja vendido duas vezes para a mesma sessão:
    UNIQUE (dia, horario, id_sala, numero_assento)
);



-- ==========================================
-- 1. ENTIDADES INDEPENDENTES E HERANÇA
-- ==========================================

CREATE TABLE pessoa (
    cpf VARCHAR(14) PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL
);

CREATE TABLE clube (
    cod SERIAL PRIMARY KEY,
    tipo VARCHAR(50) NOT NULL
);

CREATE TABLE cliente (
    cpf VARCHAR(14) PRIMARY KEY,
    cod_clube INT UNIQUE,
    status_assinatura VARCHAR(30),
    data_ass DATE,
    FOREIGN KEY (cpf) REFERENCES pessoa(cpf) ON DELETE CASCADE,
    FOREIGN KEY (cod_clube) REFERENCES clube(cod)
);

-- Entidade Fraca: Mensalidade (depende de Clube)
CREATE TABLE mensalidade (
    cod_clube INT NOT NULL,
    mes INT NOT NULL CHECK (mes BETWEEN 1 AND 12),
    ano INT NOT NULL,
    valor NUMERIC(10, 2) NOT NULL,
    PRIMARY KEY (cod_clube, mes, ano),
    FOREIGN KEY (cod_clube) REFERENCES clube(cod) ON DELETE CASCADE
);

-- ==========================================
-- 2. ESTRUTURA FÍSICA DO CINEMA E EQUIPE
-- ==========================================

CREATE TABLE cinema (
    id_cinema SERIAL PRIMARY KEY,
    localizacao VARCHAR(100) NOT NULL
);

CREATE TABLE funcionario (
    cpf VARCHAR(14) PRIMARY KEY,
    funcao VARCHAR(80) NOT NULL,
    id_cinema INT NOT NULL,
    FOREIGN KEY (cpf) REFERENCES pessoa(cpf) ON DELETE CASCADE,
    FOREIGN KEY (id_cinema) REFERENCES cinema(id_cinema)
);

CREATE TABLE sala (
    id_sala SERIAL PRIMARY KEY,
    num_assentos INT NOT NULL,
    formato_exibicao VARCHAR(10),
    id_cinema INT NOT NULL,
    FOREIGN KEY (id_cinema) REFERENCES cinema(id_cinema) ON DELETE CASCADE
);

-- Entidade Fraca: Assento (depende de Sala)
CREATE TABLE assento (
    id_sala INT NOT NULL,
    numero VARCHAR(10) NOT NULL,
    PRIMARY KEY (id_sala, numero),
    FOREIGN KEY (id_sala) REFERENCES sala(id_sala) ON DELETE CASCADE
);

-- ==========================================
-- 3. FILMES E SESSÕES
-- ==========================================

CREATE TABLE filme (
    id_filme SERIAL PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    genero VARCHAR(100) NOT NULL,
    classificacao VARCHAR(10) NOT NULL,
    ano INT NOT NULL,
    duracao VARCHAR(20) NOT NULL,
    sinopse TEXT NOT NULL,
    poster VARCHAR(255) NOT NULL,
    audio VARCHAR(50) NOT NULL,
    legenda VARCHAR(50)
);

-- Entidade Fraca: Sessão (depende de Sala + relaciona com Filme)
CREATE TABLE sessao (
    dia DATE NOT NULL,
    horario TIME NOT NULL,
    id_sala INT NOT NULL,
    id_filme INT NOT NULL,
    PRIMARY KEY (dia, horario, id_sala),
    FOREIGN KEY (id_sala) REFERENCES sala(id_sala) ON DELETE CASCADE,
    FOREIGN KEY (id_filme) REFERENCES filme(id_filme)
);

-- ==========================================
-- 4. PEDIDOS, PAGAMENTOS, INGRESSOS E BOMBONIERE
-- ==========================================

CREATE TABLE pagamento (
    nf VARCHAR(50) PRIMARY KEY,
    data DATE NOT NULL,
    hora TIME NOT NULL,
    forma VARCHAR(30) NOT NULL
);

CREATE TABLE pedido (
    id_compra SERIAL PRIMARY KEY,
    valor NUMERIC(10, 2) NOT NULL,
    cpf_cliente VARCHAR(14) NOT NULL,
    nf_pagamento VARCHAR(50) NOT NULL,
    FOREIGN KEY (cpf_cliente) REFERENCES cliente(cpf),
    FOREIGN KEY (nf_pagamento) REFERENCES pagamento(nf)
);

CREATE TABLE produto_bomboniere (
    id_prod SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    valor NUMERIC(10, 2) NOT NULL
);

-- Relacionamento N:N (Inclui) entre Pedido e Produto Bomboniere
CREATE TABLE pedido_produto (
    id_compra INT NOT NULL,
    id_prod INT NOT NULL,
    quantidade INT NOT NULL CHECK (quantidade > 0),
    PRIMARY KEY (id_compra, id_prod),
    FOREIGN KEY (id_compra) REFERENCES pedido(id_compra) ON DELETE CASCADE,
    FOREIGN KEY (id_prod) REFERENCES produto_bomboniere(id_prod)
);

CREATE TABLE ingresso (
    id_ingresso SERIAL PRIMARY KEY,
    preco NUMERIC(10, 2) NOT NULL,
    categoria VARCHAR(30) NOT NULL,
    id_compra INT NOT NULL,
    dia DATE NOT NULL,
    horario TIME NOT NULL,
    id_sala INT NOT NULL,
    numero_assento VARCHAR(10) NOT NULL,
    FOREIGN KEY (id_compra) REFERENCES pedido(id_compra) ON DELETE CASCADE,
    FOREIGN KEY (dia, horario, id_sala) REFERENCES sessao(dia, horario, id_sala),
    FOREIGN KEY (id_sala, numero_assento) REFERENCES assento(id_sala, numero),
    -- Garante que o mesmo assento não seja vendido duas vezes para a mesma sessão:
    UNIQUE (dia, horario, id_sala, numero_assento)
);


