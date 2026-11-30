from servicos.database.conector import DatabaseManager

class FuncionarioDatabase():
    def __init__(self, db_provider=None) -> None:
        # Usa o banco passado por parâmetro 
        self.db = db_provider if db_provider else DatabaseManager()

    def get_funcionarios(self, cpf=None, id_cinema=None):
        # Junta dados pessoais com cargo e cinema do funcionário; o "WHERE 1=1" facilita encaixar filtros
        query = """
            SELECT p.cpf, p.nome, p.email, f.funcao, f.id_cinema
            FROM funcionario f
            JOIN pessoa p ON p.cpf = f.cpf
            WHERE 1=1
        """
        params = []

        if cpf:
            query += " AND f.cpf = %s"
            params.append(cpf)

        # Filtra apenas funcionários alocados no cinema informado
        if id_cinema:
            query += " AND f.id_cinema = %s"
            params.append(id_cinema)

        query += " ORDER BY p.nome"
        return self.db.execute_select_all(query, tuple(params))

    def post_funcionario(self, cpf, nome, email, funcao, id_cinema):
        # Regra do sistema: quem já é cliente não pode virar funcionário
        existe = self.db.execute_select_one(
            "SELECT 1 FROM cliente WHERE cpf = %s", (cpf,)
        )
        if existe:
            return False

        # Salva nas duas tabelas juntas e se falhar no meio, desfaz tudo para não deixar dado pela metade
        try:
            self.db._ensure_connection()
            cur = self.db.cursor
            cur.execute(
                "INSERT INTO pessoa (cpf, nome, email) VALUES (%s, %s, %s)",
                (cpf, nome, email),
            )
            cur.execute(
                "INSERT INTO funcionario (cpf, funcao, id_cinema) VALUES (%s, %s, %s)",
                (cpf, funcao, id_cinema),
            )
            cur.execute(
                "INSERT INTO usuario (cpf, senha) VALUES (%s, 0)",
                (cpf,),
            )
            self.db.conn.commit()
            return True
        except Exception as e:
            print(f"Erro no banco: {e}")
            self.db.conn.rollback()
            return False

    def put_funcionario(self, cpf, funcao, id_cinema):
        # Atualiza a função e o cinema do funcionário pelo CPF
        statement = """
            UPDATE funcionario SET funcao = %s, id_cinema = %s WHERE cpf = %s
        """
        return self.db.execute_statement(statement, (funcao, id_cinema, cpf))

    def delete_funcionario(self, cpf):
        # Apaga o registro em "pessoa" (a exclusão em "funcionario" ocorre em cascata pelo banco)
        return self.db.execute_statement("DELETE FROM pessoa WHERE cpf = %s", (cpf,))