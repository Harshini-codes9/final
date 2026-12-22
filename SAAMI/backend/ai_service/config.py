"""
SAAMI AI Service Configuration
"""

import os
from pathlib import Path

from dotenv import load_dotenv


# ============================================================
# BASE DIRECTORY
# ============================================================

BASE_DIR = Path(__file__).resolve().parent


# ============================================================
# ENVIRONMENT
# ============================================================

# Load AI service .env
load_dotenv(
    BASE_DIR / ".env"
)

# Load main backend .env
load_dotenv(
    BASE_DIR.parent / ".env"
)


# ============================================================
# MONGODB
# ============================================================

MONGODB_URI = os.getenv(
    "MONGODB_URI",
    os.getenv("MONGO_URI", "")
)

MONGODB_DB_NAME = os.getenv(
    "MONGODB_DB_NAME",
    "saami"
)


# ============================================================
# GEMINI
# ============================================================

GEMINI_API_KEY = os.getenv(
    "GEMINI_API_KEY",
    ""
)

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.5-flash-lite"
)

# ============================================================
# DATA DIRECTORIES
# ============================================================

DATA_DIR = (
    BASE_DIR / "data"
)

OUTPUT_DIR = str(
    BASE_DIR / "output"
)

RAW_DATA_PATH = str(
    DATA_DIR / "raw_posts.json"
)


# ============================================================
# CREATE REQUIRED DIRECTORIES
# ============================================================

os.makedirs(
    DATA_DIR,
    exist_ok=True
)

os.makedirs(
    OUTPUT_DIR,
    exist_ok=True
)


# ============================================================
# SCRAPER CONFIGURATION
# ============================================================

MAX_POSTS = int(
    os.getenv(
        "MAX_POSTS",
        "60"
    )
)


# ============================================================
# ANALYST CONFIGURATION
# ============================================================

NUM_CLUSTERS = int(
    os.getenv(
        "NUM_CLUSTERS",
        "5"
    )
)

TOP_TRENDS = int(
    os.getenv(
        "TOP_TRENDS",
        "3"
    )
)


# ============================================================
# CONTENT GENERATION
# ============================================================

CAPTION_MIN_WORDS = int(
    os.getenv(
        "CAPTION_MIN_WORDS",
        "150"
    )
)

CAPTION_MAX_WORDS = int(
    os.getenv(
        "CAPTION_MAX_WORDS",
        "250"
    )
)


# ============================================================
# DESIGN CONFIGURATION
# ============================================================

IMAGE_SIZE = (
    1080,
    1080
)


FONT_PATH = os.getenv(
    "FONT_PATH",
    ""
)

FONT_PATH_REGULAR = os.getenv(
    "FONT_PATH_REGULAR",
    ""
)