from flask import Blueprint, jsonify, request, json, Response
from servicos.pagamento import PagamentoDatabase

pagamento_blueprint = Blueprint("pagamento", __name__)


@pagamento_blueprint.route("/pagamento", methods=["GET"])
def get_pagamento():
    nf = request.args.get("nf", "")
    data = request.args.get("data", "")
    hora = request.args.get("hora", "")
    forma = request.args.get("forma", "")
    tuplas = PagamentoDatabase().get_pagamento(nf, data, hora, forma)
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@pagamento_blueprint.route("/pagamento", methods=["POST"])
def post_pagamento():
    dados = request.get_json()
    nf = dados.get("nf")
    data = dados.get("data")
    hora = dados.get("hora")
    forma = dados.get("forma")

    PagamentoDatabase().post_pagamento(nf, data, hora, forma)

    return jsonify("Pagamento adicionado"), 201

@pagamento_blueprint.route("/finalizar_pagamento", methods=["POST"])
def post_finalizar_pagamento():
    dados = request.get_json()
    cpf_cliente = dados.get("cpf_cliente")
    valor_total = dados.get("valor_total")

    pagamento = dados.get("pagamento")
    nf = pagamento.get('nf')
    data_pag = pagamento.get('data')
    hora_pag = pagamento.get('hora')
    forma_pag = pagamento.get('forma')

    ingressos = dados.get('ingressos') or []
    produtos = dados.get('produtos') or []

    if not cpf_cliente or not nf or (not ingressos and not produtos):
        return jsonify({"erro": "Dados obrigatórios ausentes (cpf_cliente, pagamento.nf ou ingressos)."}), 400
    
    PagamentoDatabase().post_finalizar_pagamento(cpf_cliente, valor_total, nf, data_pag, hora_pag, forma_pag, ingressos, produtos)

    return jsonify("Pagamento adicionado"), 201


@pagamento_blueprint.route("/pagamento", methods=["DELETE"])
def delete_pagamento():
    nf = request.args.get("nf")
    deletou = PagamentoDatabase().delete_pagamento(nf)
    if not deletou:
        return jsonify("erro: Pagamento não encontrado"), 404
    return jsonify("Pagamento removido"), 200