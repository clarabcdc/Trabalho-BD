import uuid
from servicos.database.conector import DatabaseManager

class ClienteDatabase():
    def __init__(self, db_provider=None) -> None:
        self.db = db_provider if db_provider else DatabaseManager()

    def get_clientes(self, cpf=None, nome=None, email=None):
        query = """
                SELECT p.cpf, p.nome, p.email
                FROM cliente c
                JOIN pessoa p ON p.cpf = c.cpf
                """
        coneccao = "WHERE"
        filtro = False
        params = []

        if cpf:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} p.cpf = %s\n"
            params.append(cpf)
            filtro = True
        if nome:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(p.nome) LIKE %s\n"
            params.append(f"%{nome.lower()}%")
            filtro = True
        if email:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(p.email) = %s\n"
            params.append(email.lower())
            filtro = True

        return self.db.execute_select_all(query, tuple(params))

    def post_cliente(self, cpf, nome, email, senha=""):
        # Quem é funcionário não pode ser cliente
        existe = self.db.execute_select_one(
            "SELECT 1 FROM funcionario WHERE cpf = %s", (cpf,)
        )
        if existe:
            return False

        try:
            self.db._ensure_connection()
            cur = self.db.cursor
            cur.execute(
                """
                WITH nova_pessoa AS (
                    INSERT INTO pessoa (cpf, nome, email)
                    VALUES (%s, %s, %s)
                    RETURNING cpf
                ),
                novo_usuario AS (
                    INSERT INTO usuario (cpf, senha)
                    SELECT cpf, COALESCE(NULLIF(TRIM(%s), ''), cpf)
                    FROM nova_pessoa
                    RETURNING cpf
                )
                INSERT INTO cliente (cpf)
                SELECT cpf
                FROM novo_usuario;
                """,
                (cpf, nome, email, senha),
            )
            self.db.conn.commit()
            return True
        except Exception as e:
            print(f"Erro no banco: {e}")
            self.db.conn.rollback()
            return False




    def assinar(self, cpf, cod_clube, forma):
        mensalidade = self.db.execute_select_one("""
            SELECT valor FROM mensalidade
            WHERE cod_clube = %s
            ORDER BY ano DESC, mes DESC
            LIMIT 1         
        """, (cod_clube,))    #seleciona 1 valor
        if not mensalidade:
            return None, "Plano sem mensalidade"

        nf = f"NF-ASS-{uuid.uuid4().hex[:12].upper()}"  #nota fiscal
        self.db.execute_statement(
            "INSERT INTO pagamento (nf, data, hora, forma) VALUES (%s, CURRENT_DATE, CURRENT_TIME, %s)",
            (nf, forma),
        )



        self.db.execute_statement(
            "INSERT INTO pagamento (nf, data, hora, forma) VALUES (%s, CURRENT_DATE, CURRENT_TIME, %s)",
            (nf, forma),
        )
        self.db.execute_statement(
            "INSERT INTO pedido (valor, cpf_cliente, nf_pagamento) VALUES (%s, %s, %s)",
            (mensalidade["valor"], cpf, nf),
        )
        self.db.execute_statement("DELETE FROM assinatura WHERE cpf = %s", (cpf,))
        self.db.execute_statement(
            "INSERT INTO assinatura (cpf, cod_clube, status_assinatura, data_ass) VALUES (%s, %s, 'Ativo', CURRENT_DATE)",
            (cpf, cod_clube),
        )

        pedido = self.db.execute_select_one("SELECT id_compra FROM pedido WHERE nf_pagamento = %s", (nf,))
        return {"nf": nf, "id_compra": pedido["id_compra"], "valor": mensalidade["valor"],
                "forma": forma, "cod_clube": cod_clube}, None




    def cancelar_assinatura(self, cpf):
        statement = """
            UPDATE assinatura
            SET status_assinatura = 'Inativo', cod_clube = NULL
            WHERE cpf = %s
        """
        return self.db.execute_statement(statement, (cpf,))

    def delete_cliente(self, cpf):
        return self.db.execute_statement("DELETE FROM pessoa WHERE cpf = %s", (cpf,))

    def historico_cliente(self, cpf=None, nome=None, email=None):
        query = """
                SELECT i.id_ingresso, i.dia, i.horario, i.numero_assento, i.categoria, i.preco,
                       f.titulo, s.formato_exibicao, c.nome AS cinema
                FROM ingresso i
                JOIN pedido p ON p.id_compra = i.id_compra
                JOIN pessoa pe ON pe.cpf = p.cpf_cliente
                JOIN sessao se ON se.dia = i.dia AND se.horario = i.horario AND se.id_sala = i.id_sala
                JOIN filme f ON f.id_filme = se.id_filme
                JOIN sala s ON s.id_sala = i.id_sala
                JOIN cinema c ON c.id_cinema = s.id_cinema
                """
        coneccao = "WHERE"
        filtro = False
        params = []

        if cpf:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} pe.cpf = %s\n"
            params.append(cpf)
            filtro = True
        if nome:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(pe.nome) LIKE %s\n"
            params.append(f"%{nome.lower()}%")
            filtro = True
        if email:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(pe.email) = %s\n"
            params.append(email.lower())
            filtro = True

        query += " ORDER BY i.dia DESC, i.horario DESC, i.numero_assento"
        return self.db.execute_select_all(query, tuple(params))

    def assinatura_atual(self, cpf=None, nome=None, email=None):
        query = """
                SELECT p.cpf, p.nome, p.email, a.cod_clube, cl.tipo AS plano, a.status_assinatura, a.data_ass
                FROM cliente c
                JOIN pessoa p ON p.cpf = c.cpf
                LEFT JOIN assinatura a ON a.cpf = c.cpf
                LEFT JOIN clube cl ON cl.cod = a.cod_clube
                """
        coneccao = "WHERE"
        filtro = False
        params = []

        if cpf:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} p.cpf = %s\n"
            params.append(cpf)
            filtro = True
        if nome:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(p.nome) LIKE %s\n"
            params.append(f"%{nome.lower()}%")
            filtro = True
        if email:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(p.email) = %s\n"
            params.append(email.lower())
            filtro = True

        return self.db.execute_select_all(query, tuple(params))




    def faturas_assinatura(self, cpf=None, nome=None, email=None):
        query = """
                SELECT p.cpf, p.nome, pg.nf, pg.data, pg.hora, pg.forma, pd.valor, pd.id_compra
                FROM pedido pd
                JOIN pagamento pg ON pg.nf = pd.nf_pagamento
                JOIN pessoa p ON p.cpf = pd.cpf_cliente
                WHERE pg.nf LIKE 'NF-ASS-%%'
                """
        coneccao = "AND"
        filtro = True
        params = []

        if cpf:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} p.cpf = %s\n"
            params.append(cpf)
            filtro = True
        if nome:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(p.nome) LIKE %s\n"
            params.append(f"%{nome.lower()}%")
            filtro = True
        if email:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(p.email) = %s\n"
            params.append(email.lower())
            filtro = True
        query += " ORDER BY pg.data DESC, pg.hora DESC"

        return self.db.execute_select_all(query, tuple(params))
