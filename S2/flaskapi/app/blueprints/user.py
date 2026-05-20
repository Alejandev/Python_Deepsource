from flask import Blueprint, request, jsonify
from pydantic import ValidationError
from ..schemas.user import UserSchema

user_bp = Blueprint("user", __name__)


@user_bp.route("/users", methods=["POST"])
def create_user():
    try:
        data = request.get_json()
        # Validar datos
        user = UserSchema(**data)
        return jsonify({"message": "Validado", "data": user.model_dump()}), 201
    except ValidationError as e:
        return jsonify({"error": e.errors()}), 400
