from flask import Blueprint, jsonify, request, json, Response
from servicos.cliente import ClienteDatabase

assinatura_blueprint = Blueprint("assinatura", __name__)


@assinatura_blueprint.route("/cliente/assinar", methods=["PUT"])
def assinar_clube():
    dados = request.get_json()
    resultado, erro = ClienteDatabase().assinar(dados.get("cpf"), dados.get("cod_clube"), dados.get("forma", "PIX"))

    if erro:
        return jsonify("Erro ao efetuar assinatura"), 400
    return jsonify(resultado), 200


@assinatura_blueprint.route("/cliente/cancelar", methods=["PUT"])
def cancelar_assinatura():
    dados = request.get_json()
    if not ClienteDatabase().cancelar_assinatura(dados.get("cpf")):
        return jsonify("erro: Cliente não encontrado"), 404
    return jsonify("Assinatura cancelada"), 200




@assinatura_blueprint.route("/cliente/assinatura", methods=["GET"])
def get_assinatura_atual():
    cpf = request.args.get("cpf", "")
    nome = request.args.get("nome", "")
    email = request.args.get("email", "")
    tuplas = ClienteDatabase().assinatura_atual(cpf, nome, email)

    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@assinatura_blueprint.route("/cliente/faturas", methods=["GET"])
def get_faturas_assinatura():
    cpf = request.args.get("cpf", "")
    nome = request.args.get("nome", "")
    email = request.args.get("email", "")
    tuplas = ClienteDatabase().faturas_assinatura(cpf, nome, email)

    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200