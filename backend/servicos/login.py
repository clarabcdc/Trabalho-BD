from servicos.database.conector import DatabaseManager

class AuthDatabase:
    def __init__(self, db_provider=None) -> None:
        self.db = db_provider if db_provider else DatabaseManager()

    def login(self, email, senha):
        query = """
            SELECT
                p.cpf,
                p.nome,
                p.email,
                CASE
                    WHEN f.cpf IS NOT NULL AND LOWER(TRIM(f.funcao)) = 'gerente de unidade' THEN 'gerente'
                    WHEN f.cpf IS NOT NULL THEN 'funcionario'
                    WHEN c.cpf IS NOT NULL THEN 'cliente'
                END AS tipo,
                f.funcao,
                f.id_cinema,
                ci.nome AS nome_cinema,
                ci.localizacao AS localizacao_cinema,
                c.cod_clube,
                c.status_assinatura
            FROM usuario u
            INNER JOIN pessoa p
                ON p.cpf = u.cpf
            LEFT JOIN funcionario f
                ON f.cpf = p.cpf
            LEFT JOIN cinema ci
                ON ci.id_cinema = f.id_cinema
            LEFT JOIN cliente c
                ON c.cpf = p.cpf
            WHERE LOWER(p.email) = LOWER(%s)
              AND (f.cpf IS NOT NULL OR c.cpf IS NOT NULL)
              AND (
                  u.senha = %s
                  OR (
                      u.senha = p.cpf
                      AND regexp_replace(u.senha, '\D', '', 'g') = regexp_replace(%s, '\D', '', 'g')
                  )
              );
        """
        return self.db.execute_select_one(query, (email, senha, senha))