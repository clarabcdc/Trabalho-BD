from flask import Blueprint, jsonify, request, json, Response
from servicos.pedido import PedidoDatabase

pedido_blueprint = Blueprint("pedido", __name__)

# ==================== ROTAS DO CLUBE ====================

@pedido_blueprint.route("/pedido", methods=["GET"])
def get_pedido():
    id_compra = request.args.get("id_compra", "")
    valor = request.args.get("valor", "")
    cpf_cliente = request.args.get("cpf_cliente", "")
    nf_pagamento = request.args.get("nf_pagamento", "")
    tuplas = PedidoDatabase().get_pedido(id_compra, valor, cpf_cliente, nf_pagamento)
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@pedido_blueprint.route("/pedido", methods=["POST"])
def post_pedido():
    dados = request.get_json()
    valor = dados.get("valor")
    cpf_cliente = dados.get("cpf_cliente")
    nf_pagamento = dados.get("nf_pagamento")

    PedidoDatabase().post_pedido(valor, cpf_cliente, nf_pagamento)

    return jsonify("Clube adicionado"), 201


@pedido_blueprint.route("/pedido", methods=["DELETE"])
def delete_pedido():
    cod = request.args.get("id_compra")
    deletou = PedidoDatabase().delete_pedido(cod)
    if not deletou:
        return jsonify("erro: pedido não encontrado"), 404
    return jsonify("pedido removido"), 200


# ==================== ROTAS DA MENSALIDADE ====================
