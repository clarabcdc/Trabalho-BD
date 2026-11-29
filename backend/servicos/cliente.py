import uuid
from psycopg2 import errors as pg_errors
from servicos.database.conector import DatabaseManager

# Classe cliente, permite acesso aos dados para operação de clientes
class ClienteDatabase():

    def __init__(self, db_provider=None) -> None:
        # Usa o banco de dados passado por parâmetro 
        self.db = db_provider if db_provider else DatabaseManager()

    def get_clientes(self, cpf=None, nome=None, email=None):
        # Busca por dados pessoais junto com as informações de assinatura do cliente
        query = """
            SELECT p.cpf, p.nome, p.email,
                   c.cod_clube, c.status_assinatura, c.data_ass
            FROM cliente c
            JOIN pessoa p ON p.cpf = c.cpf
            WHERE 1=1 
        """
        params = []
        if cpf:
            query += " AND c.cpf = %s"
            params.append(cpf)
            # Ignora letras maiusculas e minusculas, e busca por qualquer nome
        if nome:
            query += " AND LOWER(p.nome) LIKE %s"
            params.append(f"%{nome.lower()}%")
        if email:
            query += " AND LOWER(p.email) = %s"
            params.append(email.lower())
        query += " ORDER BY p.nome"
        return self.db.execute_select_all(query, tuple(params))

    def post_cliente(self, cpf, nome, email):
        #  quem é funcionário não pode ser cliente
        existe = self.db.execute_select_one(
            "SELECT 1 FROM funcionario WHERE cpf = %s", (cpf,)
        )
        if existe:
            return False

        # Os dois INSERTs numa transação para que se o segundo falhar, o primeiro é desfeito
        try:
            self.db._ensure_connection()
            cur = self.db.cursor
            cur.execute(
                "INSERT INTO pessoa (cpf, nome, email) VALUES (%s, %s, %s)",
                (cpf, nome, email),
            )
            cur.execute("INSERT INTO cliente (cpf) VALUES (%s)", (cpf,))
            self.db.conn.commit()
            return True
        except Exception as e:
            print(f"Erro no banco: {e}")
            self.db.conn.rollback()
            return False

    # Formas de pagamento aceitas (as mesmas usadas nos dados de exemplo do grupo)
    FORMAS_PAGAMENTO = ("Cartão de Crédito", "Cartão de Débito", "PIX")

    # Horário de Brasília, para o servidor (que costuma rodar em UTC) gravar data/hora certas
    AGORA = "(NOW() AT TIME ZONE 'America/Sao_Paulo')"

    def assinar_com_pagamento(self, cpf, cod_clube, forma):
        """Cobra a mensalidade e ativa a assinatura numa única transação.

        Segue o diagrama ER: Cliente (Faz) Pedido (Pago por) Pagamento
        e Cliente (Assina) Clube. O valor vem da Mensalidade do clube,
        nunca do front-end. Devolve (resultado, erro).
        """
        if forma not in self.FORMAS_PAGAMENTO:
            return None, "forma de pagamento inválida"
        try:
            cod_clube = int(cod_clube)
        except (TypeError, ValueError):
            return None, "plano inválido"

        try:
            self.db._ensure_connection()
            cur = self.db.cursor

            cur.execute(
                "SELECT cod_clube, status_assinatura FROM cliente WHERE cpf = %s", (cpf,)
            )
            cliente = cur.fetchone()
            if not cliente:
                self.db.conn.rollback()
                return None, "cliente não encontrado"

            ja_assina = (
                cliente["cod_clube"] is not None
                and int(cliente["cod_clube"]) == cod_clube
                and str(cliente["status_assinatura"] or "").lower() == "ativo"
            )
            if ja_assina:
                self.db.conn.rollback()
                return None, "você já assina este plano"

            # Mensalidade (entidade fraca de Clube): a do mês atual ou a mais recente
            cur.execute(
                f"""
                SELECT valor FROM mensalidade
                WHERE cod_clube = %s
                ORDER BY (mes = EXTRACT(MONTH FROM {self.AGORA})
                          AND ano = EXTRACT(YEAR FROM {self.AGORA})) DESC,
                         ano DESC, mes DESC
                LIMIT 1
                """,
                (cod_clube,),
            )
            mensalidade = cur.fetchone()
            if not mensalidade:
                self.db.conn.rollback()
                return None, "plano sem mensalidade cadastrada"
            valor = mensalidade["valor"]

            # Pagamento -> Pedido -> assinatura do cliente, tudo ou nada
            nf = f"NF-ASS-{uuid.uuid4().hex[:12].upper()}"
            cur.execute(
                f"""
                INSERT INTO pagamento (nf, data, hora, forma)
                VALUES (%s, {self.AGORA}::date, date_trunc('second', {self.AGORA})::time, %s)
                """,
                (nf, forma),
            )
            cur.execute(
                """
                INSERT INTO pedido (valor, cpf_cliente, nf_pagamento)
                VALUES (%s, %s, %s) RETURNING id_compra
                """,
                (valor, cpf, nf),
            )
            id_compra = cur.fetchone()["id_compra"]
            cur.execute(
                f"""
                UPDATE cliente
                SET cod_clube = %s, status_assinatura = 'Ativo', data_ass = {self.AGORA}::date
                WHERE cpf = %s
                """,
                (cod_clube, cpf),
            )
            self.db.conn.commit()
            return {
                "nf": nf,
                "id_compra": id_compra,
                "valor": valor,
                "forma": forma,
                "cod_clube": cod_clube,
            }, None

        except pg_errors.UniqueViolation:
            self.db.conn.rollback()
            return None, "este plano já está vinculado a outro cliente (UNIQUE em cliente.cod_clube)"
        except pg_errors.ForeignKeyViolation:
            self.db.conn.rollback()
            return None, "plano inexistente"
        except Exception as e:
            print(f"Erro no banco: {e}")
            self.db.conn.rollback()
            return None, "não foi possível concluir o pagamento"

    def assinar_clube(self, cpf, cod_clube):
        statement = """
            UPDATE cliente
            SET cod_clube = %s, status_assinatura = 'ativo', data_ass = CURRENT_DATE
            WHERE cpf = %s
        """
        return self.db.execute_statement(statement, (cod_clube, cpf))

    def cancelar_assinatura(self, cpf):
        # Vincula o cliente ao clube e marca a assinatura como ativa na data de hoje
        statement = """
            UPDATE cliente
            SET status_assinatura = 'cancelado', cod_clube = NULL
            WHERE cpf = %s
        """
        return self.db.execute_statement(statement, (cpf,))

    def delete_cliente(self, cpf):
        return self.db.execute_statement("DELETE FROM pessoa WHERE cpf = %s", (cpf,))

    def historico_cliente(self, cpf=None, nome=None, email=None):
        # Busca os ingressos do cliente (ativos e histórico) com dados da sessão, filme e cinema
        query = """
            SELECT
                i.id_ingresso,
                i.preco,
                i.categoria,
                i.numero_assento,
                i.dia,
                i.horario,
                i.id_sala,
                f.titulo,
                (i.dia + i.horario) >= NOW() AS ativo,
                i.id_compra,
                s.formato_exibicao,
                c.nome AS cinema
            FROM ingresso i
            JOIN pedido p  ON p.id_compra = i.id_compra
            JOIN pessoa pe ON pe.cpf = p.cpf_cliente
            JOIN sessao se ON se.dia = i.dia AND se.horario = i.horario AND se.id_sala = i.id_sala
            JOIN filme f   ON f.id_filme = se.id_filme
            JOIN sala s    ON s.id_sala = i.id_sala
            JOIN cinema c  ON c.id_cinema = s.id_cinema
            WHERE 1=1
        """
        params = []
        if cpf:
            query += " AND pe.cpf = %s"
            params.append(cpf)
        if nome:
            query += " AND LOWER(pe.nome) LIKE %s"
            params.append(f"%{nome.lower()}%")
        if email:
            query += " AND LOWER(pe.email) = %s"
            params.append(email.lower())
        query += " ORDER BY i.dia DESC, i.horario DESC, i.numero_assento ASC"
        return self.db.execute_select_all(query, tuple(params))