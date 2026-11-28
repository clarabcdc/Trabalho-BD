from servicos.database.conector import DatabaseManager

class PessoaDatabase():
    def __init__(self, db_provider=None) -> None:
        # Usa o banco passado por parâmetro (bom para testes) 
        self.db = db_provider if db_provider else DatabaseManager()

    def get_pessoas(self, cpf=None, nome=None):
        # O WHERE 1=1 serve só para facilitar ir colando os filtros com "AND"
        query = "SELECT * FROM pessoa WHERE 1=1"
        params = []

        if cpf:
            query += " AND cpf = %s"
            params.append(cpf)

        # Ignora maiúsculas ou minúsculas e encontra trechos do nome
        if nome:
            query += " AND LOWER(nome) LIKE %s" #O like da prova aparecendo aqui também =)

        return self.db.execute_select_all(query, tuple(params))

    def get_pessoa(self, cpf):
        # Busca uma única pessoa pelo CPF
        return self.db.execute_select_one("SELECT * FROM pessoa WHERE cpf = %s", (cpf,))

    def put_pessoa(self, cpf, nome, email):
        # Atualiza nome e e-mail da pessoa com o CPF informado
        statement = """
            UPDATE pessoa SET nome = %s, email = %s WHERE cpf = %s
        """
        return self.db.execute_statement(statement, (nome, email, cpf))

    def delete_pessoa(self, cpf):
        # cliente e funcionario têm ON DELETE CASCADE, então somem junto
        return self.db.execute_statement("DELETE FROM pessoa WHERE cpf = %s", (cpf,))