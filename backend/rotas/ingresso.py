from servicos.database.conector import DatabaseManager

class IngressoDatabase():
    def __init__(self, db_provider=None) -> None:
        # Se não vier um provider, cria um novo agora (evita conexões mortas)
        self.db = db_provider if db_provider else DatabaseManager()

    def get_ingresso(self, id_ingresso = None, preco = None, categoria = None, id_compra = None, dia = None, horario = None, id_sala = None, numero_assento = None):
        query = """
                SELECT * FROM ingresso
                """
        coneccao = "WHERE"
        filtro = False

        if id_ingresso:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} id_ingresso = '{id_ingresso}'\n"
            filtro = True
        if preco:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} preco = '{preco}'\n"
            filtro = True

        if categoria:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} categoria = '{categoria}'\n"
            filtro = True

        if id_compra:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} id_compra = '{id_compra}'\n"
            filtro = True

        if dia:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} dia = '{dia}'\n"
            filtro = True

        if horario:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} horario = '{horario}'\n"
            filtro = True

        if id_sala:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} id_sala = '{id_sala}'\n"
            filtro = True

        if numero_assento:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} numero_assento = '{numero_assento}'\n"
            filtro = True
        
            
        return DatabaseManager().buscar(query)


    def post_ingresso(self, preco, categoria, id_compra, dia, horario, id_sala, numero_assento):
        
        statement = f"""
            INSERT INTO ingresso (preco, categoria, id_compra, dia, horario, id_sala, numero_assento)
            VALUES ({preco}, {categoria}, {id_compra}, {dia}, {horario}, {id_sala}, {numero_assento})
        """

        return self.db.execute_statement(statement)


    def delete_ingresso(self, id_ingresso):

       #como os deletes do clube estão cascade, vai deletar todas as mensalidades ligadas a ele.
        statement = f"""
            DELETE FROM ingresso
            WHERE id_ingresso = {id_ingresso}
        """

        return self.db.execute_statement(statement)

    