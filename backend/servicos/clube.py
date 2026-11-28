from servicos.database.conector import DatabaseManager

class ClubeDatabase():
    def __init__(self, db_provider=None) -> None:
        # Se não vier um provider, cria um novo agora (evita conexões mortas)
        self.db = db_provider if db_provider else DatabaseManager()

    def get_clubes(self, cod = None, tipo = None):
        query = """
                SELECT * FROM clube
                """
        coneccao = "WHERE"
        filtro = False

        if cod:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} cod = '{cod}'\n"
            filtro = True
        if tipo:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} tipo = '{tipo}'\n"
            filtro = True
        
            
        return DatabaseManager().buscar(query)


    def post_clube(self, tipo):
        
        statement = f"""
            INSERT INTO clube (tipo)
            VALUES ('{tipo}')
        """

        return self.db.execute_statement(statement)


    def delete_clube(self, cod):

       #como os deletes do clube estão cascade, vai deletar todas as mensalidades ligadas a ele.
        statement = f"""
            DELETE FROM clube
            WHERE cod = {cod}
        """

        return self.db.execute_statement(statement)

    #=========================== Metodos das mensalidade (ENTIDADE FRACA) ==========================================

    def get_mensalidade(self, cod = None, mes = None, ano = None):
        query = """
                SELECT * FROM mensalidade
                """
        coneccao = "WHERE"
        filtro = False

        if cod:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} cod_clube = '{cod}'\n"
            filtro = True
        if mes:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} mes = '{mes}'\n"
            filtro = True

        if ano:
                    if filtro:
                        coneccao = "AND"
                    query += f" {coneccao} ano = '{ano}'\n"
                    filtro = True
            
        return DatabaseManager().buscar(query)

    def post_mensalidade(self, cod, mes, ano, valor):
        
        statement = f"""
            INSERT INTO mensalidade (cod_clube, mes, ano, valor )
            VALUES ({cod}, {mes}, {ano}, {valor})
        """

        return self.db.execute_statement(statement)

    def put_mensalidade(self, cod, mes, ano, valor):
        statement = f"""
            UPDATE mensalidade
            SET valor = {valor}
            WHERE cod_clube = {cod} AND mes = {mes} AND ano = {ano}
        """
        return self.db.execute_statement(statement)

    def delete_mensalidade(self, cod, mes, ano):
        if not (str(cod).isdigit() and str(mes).isdigit() and str(ano).isdigit()):
            return False

        # Como a chave primária é composta (cod_clube, mes, ano),
        # precisa dos 3 no WHERE para não apagar meses de outros clubes ou anos.
        statement = f"""
            DELETE FROM mensalidade
            WHERE cod_clube = {cod} AND mes = {mes} AND ano = {ano}
        """
        return self.db.execute_statement(statement)