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