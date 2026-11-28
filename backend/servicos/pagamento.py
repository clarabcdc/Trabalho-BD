from servicos.database.conector import DatabaseManager

class PagamentoDatabase():
    def __init__(self, db_provider=None) -> None:
        self.db = db_provider if db_provider else DatabaseManager()

    def get_pagamento(self, nf=None, data=None, hora=None, forma=None):
        query = "SELECT * FROM pagamento"
        coneccao = "WHERE"

        if nf:
            query += f" {coneccao} nf = '{nf}'\n"
            coneccao = "AND"
        if data:
            query += f" {coneccao} data = '{data}'\n"
            coneccao = "AND"
        if hora:
            query += f" {coneccao} hora = '{hora}'\n"
            coneccao = "AND"
        if forma:
            query += f" {coneccao} forma = '{forma}'\n"

        return DatabaseManager().buscar(query)

    def post_pagamento(self, nf, data, hora, forma):
        statement = f"""
            INSERT INTO pagamento (nf, data, hora, forma)
            VALUES ('{nf}', '{data}', '{hora}', '{forma}')
        """
        return self.db.execute_statement(statement)

    def delete_pagamento(self, nf):
        if not nf:
            return False
        statement = f"""
            DELETE FROM pagamento
            WHERE nf = '{nf}'
        """
        return self.db.execute_statement(statement)