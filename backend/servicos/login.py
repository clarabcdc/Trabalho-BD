import re
from servicos.database.conector import DatabaseManager

#login = email
#senha = CPF

def so_digitos(texto):
    return re.sub(r"\D", "", texto)

class AuthDatabase():
    def __init__(self, db_provider=None) -> None:
        self.db = db_provider if db_provider else DatabaseManager()

    def login(self, email, senha):
        pessoa = self.db.execute_select_one(
            """
            SELECT cpf, nome, email 
            FROM pessoa 
            WHERE LOWER(email) = LOWER(%s)
            """,
            (email,)
        )
        if not pessoa:
            return None
        
        
        if so_digitos(senha) != so_digitos(pessoa["cpf"]):
            return None

        funcionario = self.db.execute_select_one(
            """
            SELECT cpf 
            FROM funcionario 
            WHERE cpf = %s""",
            (pessoa["cpf"],)
        )

        if(funcionario):
            pessoa["tipo"] = "funcionario"
        
        else:
            pessoa["tipo"] = "cliente"

        del pessoa["cpf"]
        return pessoa