from flask import Blueprint, jsonify, request, json, Response
from servicos.bomboniere import BomboniereDatabase

bomboniere_blueprint = Blueprint("bomboniere", __name__)

# ==================== ROTAS DA BOMBONIERE ====================

@bomboniere_blueprint.route("/bomboniere", methods=["GET"])
def get_bomboniere():
    id_produto = request.args.get("id_produto", "")
    nome = request.args.get("nome", "")
    valor = request.args.get("valor", "")
    descricao = request.args.get("descricao", "")
    tamanho = request.args.get("tamanho", "")
    tuplas = BomboniereDatabase().get_bomboniere(id_produto, nome, valor, descricao, tamanho)
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@bomboniere_blueprint.route("/bomboniere", methods=["POST"])
def post_bomboniere():
    dados = request.get_json()
    nome = dados.get("nome")
    valor = dados.get("valor")
    descricao = dados.get("descricao")
    tamanho = dados.get("tamanho")

    BomboniereDatabase().post_bomboniere(nome, valor, descricao, tamanho)

    return jsonify("Produto adicionado"), 201


@bomboniere_blueprint.route("/bomboniere", methods=["DELETE"])
def delete_bomboniere():
    cod = request.args.get("id_produto")
    deletou = BomboniereDatabase().delete_bomboniere(cod)
    if not deletou:
        return jsonify("erro: Produto não encontrado"), 404
    return jsonify("produto removido"), 200