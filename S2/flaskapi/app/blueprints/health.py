from flask import Blueprint
from flask import request

health_bp = Blueprint("health", __name__)


@health_bp.route("/health", methods=["GET"])
def health_check():
    return {"status": "healthy", "ip": request.remote_addr}
