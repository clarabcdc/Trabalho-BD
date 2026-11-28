from flask import Blueprint, jsonify, request
from servicos.login import AuthDatabase

auth_blueprint = Blueprint("auth", __name__)

@auth_blueprint.route("/login", methods=["POST"])
def login():
    dados = request.get_json()
    email = dados.get("email", "").strip() #remove espaços
    senha = dados.get("senha", "")

    usuario = AuthDatabase().login(email, senha)
    if not usuario:
        return jsonify("erro: E-mail ou senha inválidos"), 401
    return jsonify(usuario), 200