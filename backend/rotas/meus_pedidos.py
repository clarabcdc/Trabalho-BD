import json
from flask import Blueprint, Response, request
from servicos.meus_pedidos import MeusPedidosDatabase
from servicos.cliente import ClienteDatabase

meus_pedidos_blueprint = Blueprint("meus_pedidos", __name__)

def resposta(dados, status=200):
    return Response(json.dumps(dados, default=str, ensure_ascii=False),
                    status=status, mimetype="application/json")


def status_pagamento(assinatura):
    if assinatura["status_assinatura"] != "Ativo":
        return "Assinatura inativa"
    if assinatura["mensalidade_atual"] is None:
        return "Pagamento atrasado"
    else: 
        return "Pagamento em dia"

@meus_pedidos_blueprint.route("/meus_pedidos", methods=["GET"])
def get_meus_pedidos():
    email = request.args.get("email", "").strip()
    db = MeusPedidosDatabase()
    cpf = db.get_cpf_por_email(email)
    if not cpf:
        return resposta("erro: usuário não encontrado", 404)

    assinatura = db.get_assinatura(cpf)
    if assinatura:
        assinatura = dict(assinatura)
        assinatura["status"] = status_pagamento(assinatura)

    return resposta({"assinatura": assinatura, "ingressos": db.get_ingressos(cpf)})

@meus_pedidos_blueprint.route("/meus_pedidos/ingresso/<int:id_ingresso>", methods=["DELETE"])
def delete_ingresso(id_ingresso):
    email = request.args.get("email", "").strip()
    db = MeusPedidosDatabase()
    cpf = db.get_cpf_por_email(email)
    if not cpf:
        return resposta("erro: usuário não encontrado", 404)
    if not db.remover_ingresso(id_ingresso, cpf):
        return resposta("erro: não foi possível remover o ingresso", 400)
    return resposta("Ingresso removido")

@meus_pedidos_blueprint.route("/meus_pedidos/assinatura", methods=["DELETE"])
def delete_assinatura():
    email = request.args.get("email", "").strip()
    cpf = MeusPedidosDatabase().get_cpf_por_email(email)
    if not cpf:
        return resposta("erro: usuário não encontrado", 404)
    if not ClienteDatabase().cancelar_assinatura(cpf):
        return resposta("erro: não foi possível cancelar", 400)
    return resposta("Assinatura cancelada")
