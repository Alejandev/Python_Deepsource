from flask import Flask


def create_app():
    app = Flask(__name__)
    app.config["SECRET_KEY"] = "dev"

    # Registro de Blueprints
    from .blueprints.health import health_bp
    from .blueprints.user import user_bp

    app.register_blueprint(health_bp, url_prefix="/api/v1")
    app.register_blueprint(user_bp, url_prefix="/api/v1")

    return app
