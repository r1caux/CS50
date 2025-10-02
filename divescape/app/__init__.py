# __init__.py: Flask app factory and configuration
from flask import Flask
from cs50 import SQL
import os

# Environment variable and default for database path
DB_ENV = "DIVESCAPE_DB"
DEFAULT_DB = "divescape.db"

# Flask app factory function
# Optionally accepts a test_config dict for testing overrides
def create_app(test_config: dict | None = None) -> Flask:
    app = Flask(__name__)
    # Load config from environment and defaults
    app.config.from_mapping(
        DIVESCAPE_DB=os.environ.get(DB_ENV, DEFAULT_DB),
        TEMPLATES_AUTO_RELOAD=True
    )
    if test_config:
        app.config.update(test_config)

    # Attach SQL database connection to app
    app.db = SQL(f"sqlite:///{app.config['DIVESCAPE_DB']}")  # type: ignore[attr-defined]

    # Set HTTP headers for cache control and security
    @app.after_request
    def _headers(resp):
        resp.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        resp.headers["Expires"] = 0
        resp.headers["Pragma"]  = "no-cache"
        resp.headers["X-Content-Type-Options"] = "nosniff"
        return resp

    # Register UI and API blueprints
    from .routes.ui import ui_bp
    from .routes.api import api_bp
    app.register_blueprint(ui_bp)
    app.register_blueprint(api_bp)

    return app
