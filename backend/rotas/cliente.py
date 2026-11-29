from flask import Blueprint, jsonify, request, json, Response
from servicos.cliente import ClienteDatabase

# Agrupa as rotas relacionadas a clientes para registrar no app Flask
cliente_blueprint = Blueprint("cliente", __name__)


@cliente_blueprint.route("/cliente", methods=["GET"])
def get_clientes():
    # Lê filtros opcionais da URL se vazios significam sem filtro
    cpf = request.args.get("cpf", "")
    nome = request.args.get("nome", "")
    email = request.args.get("email", "")
    tuplas = ClienteDatabase().get_clientes(cpf, nome, email)

    # default=str evita erro ao serializar datas ou outros tipos em JSON
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@cliente_blueprint.route("/cliente", methods=["POST"])
def post_cliente():
    # Recebe os dados do novo cliente enviados no corpo da requisição em JSON
    dados = request.get_json()
    ok = ClienteDatabase().post_cliente(
        dados.get("cpf"), dados.get("nome"), dados.get("email")
    )

    # Retorna 400 se o cadastro falhar (ex.: já existe ou CPF pertence a funcionário)
    if not ok:
        return jsonify("erro: não foi possível cadastrar (CPF/e-mail já existe ou é funcionário)"), 400
    return jsonify("Cliente cadastrado"), 201


@cliente_blueprint.route("/cliente/assinar", methods=["PUT"])
def assinar_clube():
    # Lê CPF, clube (cod_clube ou tipo) e forma de pagamento para efetivar a assinatura
    dados = request.get_json()
    ok = ClienteDatabase().assinar_clube(
        dados.get("cpf"),
        dados.get("cod_clube"),
        dados.get("tipo"),
        dados.get("forma", "PIX"),
    )

    if not ok:
        return jsonify("erro: não foi possível assinar o clube"), 400
    return jsonify("Assinatura realizada"), 200

@cliente_blueprint.route("/cliente/cancelar", methods=["PUT"])
def cancelar_assinatura():
    # Pega o CPF no JSON e tenta cancelar a assinatura do cliente
    dados = request.get_json()
    if not ClienteDatabase().cancelar_assinatura(dados.get("cpf")):
        return jsonify("erro: Cliente não encontrado"), 404
    return jsonify("Assinatura cancelada"), 200


@cliente_blueprint.route("/cliente", methods=["DELETE"])
def delete_cliente():
    # Pega o CPF na URL (ex.: /cliente?cpf=12345678900) para remover o cliente
    cpf = request.args.get("cpf")
    if not ClienteDatabase().delete_cliente(cpf):
        return jsonify("erro: Cliente não encontrado"), 404
    return jsonify("Cliente removido"), 200

@cliente_blueprint.route("/cliente/historico", methods=["GET"])
def get_historico_cliente():
    # Lê filtros opcionais da URL; se vazios, significam sem filtro
    cpf = request.args.get("cpf", "")
    nome = request.args.get("nome", "")
    email = request.args.get("email", "")
    tuplas = ClienteDatabase().historico_cliente(cpf, nome, email)

    # default=str evita erro ao serializar datas, horários ou Decimal em JSON
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200

@cliente_blueprint.route("/cliente/assinatura", methods=["GET"])
def get_assinatura_atual():
    # Lê filtros opcionais da URL; se vazios, significam sem filtro
    cpf = request.args.get("cpf", "")
    nome = request.args.get("nome", "")
    email = request.args.get("email", "")
    tuplas = ClienteDatabase().assinatura_atual(cpf, nome, email)

    # default=str evita erro ao serializar datas ou Decimal em JSON
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@cliente_blueprint.route("/cliente/faturas", methods=["GET"])
def get_faturas_assinatura():
    # Lê filtros opcionais da URL; se vazios, significam sem filtro
    cpf = request.args.get("cpf", "")
    nome = request.args.get("nome", "")
    email = request.args.get("email", "")
    tuplas = ClienteDatabase().faturas_assinatura(cpf, nome, email)

    # default=str evita erro ao serializar datas, horários ou Decimal em JSON
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200