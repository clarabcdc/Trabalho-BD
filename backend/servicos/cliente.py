from servicos.database.conector import DatabaseManager

# Classe cliente, permite acesso aos dados para operação de clientes
class ClienteDatabase():

    def __init__(self, db_provider=None) -> None:
        # Usa o banco de dados passado por parâmetro 
        self.db = db_provider if db_provider else DatabaseManager()

    def get_clientes(self, cpf=None, nome=None):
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