from flask import Blueprint, jsonify, request, json, Response
from servicos.cliente import ClienteDatabase

cliente_blueprint = Blueprint("cliente", __name__)


@cliente_blueprint.route("/cliente", methods=["GET"])
def get_clientes():
    cpf = request.args.get("cpf", "")
    nome = request.args.get("nome", "")
    email = request.args.get("email", "")
    tuplas = ClienteDatabase().get_clientes(cpf, nome, email)

    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@cliente_blueprint.route("/cliente", methods=["POST"])
def post_cliente():
    dados = request.get_json()
    ok = ClienteDatabase().post_cliente(
        dados.get("cpf"), dados.get("nome"), dados.get("email")
    )
    if not ok:
        return jsonify("Erro ao realizar o cadastro"), 400
    return jsonify("Cliente cadastrado"), 201


@cliente_blueprint.route("/cliente", methods=["DELETE"])
def delete_cliente():
    cpf = request.args.get("cpf")
    if not ClienteDatabase().delete_cliente(cpf):
        return jsonify("erro: Cliente não encontrado"), 404
    return jsonify("Cliente removido"), 200





@cliente_blueprint.route("/cliente/historico", methods=["GET"])
def get_historico_cliente():
    cpf = request.args.get("cpf", "")
    nome = request.args.get("nome", "")
    email = request.args.get("email", "")
    tuplas = ClienteDatabase().historico_cliente(cpf, nome, email)

    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200








