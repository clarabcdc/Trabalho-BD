from servicos.database.conector import DatabaseManager

class PedidoProdutoDatabase():
    def __init__(self, db_provider=None) -> None:
        self.db = db_provider if db_provider else DatabaseManager()

    def get_pedido_produto(self, id_compra=None, id_prod=None):
        query = """
            SELECT pp.id_compra, pp.id_prod, pb.nome, pb.valor, pp.quantidade
            FROM pedido_produto pp
            JOIN produto_bomboniere pb ON pp.id_prod = pb.id_prod
        """
        coneccao = "WHERE"

        if id_compra:
            query += f" {coneccao} pp.id_compra = {id_compra}\n"
            coneccao = "AND"
        if id_prod:
            query += f" {coneccao} pp.id_prod = {id_prod}\n"

        return DatabaseManager().buscar(query)

    def post_pedido_produto(self, id_compra, id_prod, quantidade):
        statement = f"""
            INSERT INTO pedido_produto (id_compra, id_prod, quantidade)
            VALUES ({id_compra}, {id_prod}, {quantidade})
        """
        return self.db.execute_statement(statement)

    def delete_pedido_produto(self, id_compra, id_prod):
        if not (str(id_compra).isdigit() and str(id_prod).isdigit()):
            return False
        statement = f"""
            DELETE FROM pedido_produto
            WHERE id_compra = {id_compra} AND id_prod = {id_prod}
        """
        return self.db.execute_statement(statement)