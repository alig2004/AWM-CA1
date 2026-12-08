from .settings import *

# This lab binds Nginx to localhost and intentionally uses HTTP.
DEBUG = False
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "74.152.34.123"]
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "static_collected"