from flask import Blueprint, jsonify, request, json, Response
from servicos.bomboniere import BomboniereDatabase

bomboniere_blueprint = Blueprint("bomboniere", __name__)

# ==================== ROTAS DO CLUBE ====================

@bomboniere_blueprint.route("/bomboniere", methods=["GET"])
def get_bomboniere():
    id_produto = request.args.get("id_produto", "")
    nome = request.args.get("nome", "")
    valor = request.args.get("valor", "")
    tuplas = BomboniereDatabase().get_bomboniere(id_produto, nome, valor)
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@bomboniere_blueprint.route("/bomboniere", methods=["POST"])
def post_bomboniere():
    dados = request.get_json()
    nome = dados.get("nome")
    valor = dados.get("valor")

    BomboniereDatabase().post_bomboniere(nome, valor)

    return jsonify("Produto adicionado"), 201


@bomboniere_blueprint.route("/bomboniere", methods=["DELETE"])
def delete_bomboniere():
    cod = request.args.get("id_produto")
    deletou = BomboniereDatabase().delete_bomboniere(cod)
    if not deletou:
        return jsonify("erro: Produto não encontrado"), 404
    return jsonify("produto removido"), 200

