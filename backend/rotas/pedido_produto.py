from flask import Blueprint, jsonify, request, json, Response
from servicos.pedido_produto import PedidoProdutoDatabase

pedido_produto_blueprint = Blueprint("pedido_produto", __name__)


@pedido_produto_blueprint.route("/pedido_produto", methods=["GET"])
def get_pedido_produto():
    id_compra = request.args.get("id_compra", "")
    id_prod = request.args.get("id_prod", "")
    tuplas = PedidoProdutoDatabase().get_pedido_produto(id_compra, id_prod)
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@pedido_produto_blueprint.route("/pedido_produto", methods=["POST"])
def post_pedido_produto():
    dados = request.get_json()
    id_compra = dados.get("id_compra")
    id_prod = dados.get("id_prod")
    quantidade = dados.get("quantidade")

    PedidoProdutoDatabase().post_pedido_produto(id_compra, id_prod, quantidade)

    return jsonify("Produto adicionado ao pedido"), 201


@pedido_produto_blueprint.route("/pedido_produto", methods=["DELETE"])
def delete_pedido_produto():
    id_compra = request.args.get("id_compra")
    id_prod = request.args.get("id_prod")
    deletou = PedidoProdutoDatabase().delete_pedido_produto(id_compra, id_prod)
    if not deletou:
        return jsonify("erro: Item do pedido não encontrado"), 404
    return jsonify("Produto removido do pedido"), 200