import re
from flask import Blueprint, jsonify, request
from servicos.cliente import ClienteDatabase

cadastro_blueprint = Blueprint("cadastro", __name__)

@cadastro_blueprint.route("/cadastro", methods=["POST"])
def post_cadastro():
    dados = request.get_json()
    nome = dados.get("nome", "").strip()
    email = dados.get("email", "").strip()
    cpf = re.sub(r"\D", "", dados.get("cpf", "")) #só numeros
    if len(cpf) != 11:
        return jsonify("erro: Insira um CPF válido"), 400

    cpf = f"{cpf[:3]}.{cpf[3:6]}.{cpf[6:9]}-{cpf[9:]}" #formata para evitar duplicidade
    ok = ClienteDatabase().post_cliente(cpf, nome, email)
    if not ok:
        return jsonify("erro: não foi possível cadastrar"), 400
    return jsonify("Cliente cadastrado"), 201

    