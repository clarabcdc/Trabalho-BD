from servicos.database.conector import DatabaseManager

class BomboniereDatabase():
    def __init__(self, db_provider=None) -> None:
        # Se não vier um provider, cria um novo agora (evita conexões mortas)
        self.db = db_provider if db_provider else DatabaseManager()

    def get_bomboniere(self, id_produto = None, nome = None, valor = None):
        query = """
                SELECT * FROM produto_bomboniere
                """
        coneccao = "WHERE"
        filtro = False

        if id_produto:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} id_prod = '{id_produto}'\n"
            filtro = True
        if nome:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} nome = '{nome}'\n"
            filtro = True

        if valor:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} valor = '{valor}'\n"
            filtro = True
        
            
        return DatabaseManager().buscar(query)


    def post_bomboniere(self, nome, valor):
        statement = f"""
            INSERT INTO produto_bomboniere (nome, valor)
            VALUES ('{nome}', {valor})
        """
        return self.db.execute_statement(statement)


    def delete_bomboniere(self, id_prod):

       #como os deletes do clube estão cascade, vai deletar todas as mensalidades ligadas a ele.
        statement = f"""
            DELETE FROM produto_bomboniere
            WHERE id_prod = {id_prod}
        """

        return self.db.execute_statement(statement)

    