from datetime import datetime
from flask import Blueprint, jsonify, request
from servicos.filmes import FilmesDatabase

dashboard_blueprint = Blueprint("dashboard", __name__)

@dashboard_blueprint.route("/dashboard/filmes-cartaz", methods=["GET"])
def get_filmes_cartaz():
    id_cinema = request.args.get("id_cinema", type=int)
    data_inicio = request.args.get("data_inicio", "").strip()
    data_fim = request.args.get("data_fim", "").strip()

    if not id_cinema or not data_inicio or not data_fim:
        return jsonify({"erro": "Informe id_cinema, data_inicio e data_fim"}), 400

    try:
        dt_ini = datetime.strptime(data_inicio, "%Y-%m-%d").date()
        dt_fim = datetime.strptime(data_fim, "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"erro": "Datas devem estar no formato YYYY-MM-DD"}), 400

    if dt_ini > dt_fim:
        return jsonify({"erro": "A data de início não pode ser maior que a data de fim"}), 400

    filmes = FilmesDatabase().get_filmes_em_cartaz_filial(id_cinema, data_inicio, data_fim)
    return jsonify(filmes), 200

@dashboard_blueprint.route("/dashboard/vendas-periodo", methods=["GET"])
def get_vendas_periodo():
    id_cinema = request.args.get("id_cinema", type=int)
    data_inicio = request.args.get("data_inicio", "").strip()
    data_fim = request.args.get("data_fim", "").strip()

    if not id_cinema or not data_inicio or not data_fim:
        return jsonify({"erro": "Informe id_cinema, data_inicio e data_fim"}), 400

    try:
        dt_ini = datetime.strptime(data_inicio, "%Y-%m-%d").date()
        dt_fim = datetime.strptime(data_fim, "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"erro": "Datas devem estar no formato YYYY-MM-DD"}), 400

    if dt_ini > dt_fim:
        return jsonify({"erro": "A data de início não pode ser maior que a data de fim"}), 400

    linhas = FilmesDatabase().get_vendas_ingressos_filial(id_cinema, data_inicio, data_fim)

    por_categoria = []
    total_ingressos = 0
    faturamento_total = 0.0

    for item in linhas or []:
        if isinstance(item, dict):
            cat = item.get("categoria") or "Não informada"
            qtd = int(item.get("quantidade") or 0)
            valor = float(item.get("valor_total") or 0)
        else:
            cat = item[0] or "Não informada"
            qtd = int(item[1] or 0)
            valor = float(item[2] or 0)

        total_ingressos += qtd
        faturamento_total += valor
        por_categoria.append({
            "categoria": cat,
            "quantidade": qtd,
            "valor_total": round(valor, 2),
        })

    return jsonify({
        "total_ingressos": total_ingressos,
        "faturamento_total": round(faturamento_total, 2),
        "por_categoria": por_categoria,
    }), 200

@dashboard_blueprint.route("/dashboard/vendas-filme", methods=["GET"])
def get_vendas_filme():
    id_cinema = request.args.get("id_cinema", type=int)
    id_filme = request.args.get("id_filme", type=int)
    data_inicio = request.args.get("data_inicio", "").strip()
    data_fim = request.args.get("data_fim", "").strip()

    if not id_cinema or not id_filme or not data_inicio or not data_fim:
        return jsonify({"erro": "Informe id_cinema, id_filme, data_inicio e data_fim"}), 400

    try:
        dt_ini = datetime.strptime(data_inicio, "%Y-%m-%d").date()
        dt_fim = datetime.strptime(data_fim, "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"erro": "Datas devem estar no formato YYYY-MM-DD"}), 400

    if dt_ini > dt_fim:
        return jsonify({"erro": "A data de início não pode ser maior que a data de fim"}), 400

    linhas = FilmesDatabase().get_vendas_ingressos_filme(
        id_cinema, id_filme, data_inicio, data_fim
    )

    por_categoria = []
    total_ingressos = 0
    faturamento_total = 0.0

    for item in linhas or []:
        if isinstance(item, dict):
            cat = item.get("categoria") or "Não informada"
            qtd = int(item.get("quantidade") or 0)
            valor = float(item.get("valor_total") or 0)
        else:
            cat = item[0] or "Não informada"
            qtd = int(item[1] or 0)
            valor = float(item[2] or 0)

        total_ingressos += qtd
        faturamento_total += valor
        por_categoria.append({
            "categoria": cat,
            "quantidade": qtd,
            "valor_total": round(valor, 2),
        })

    return jsonify({
        "total_ingressos": total_ingressos,
        "faturamento_total": round(faturamento_total, 2),
        "por_categoria": por_categoria,
    }), 200