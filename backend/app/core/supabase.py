
import os
from pathlib import Path

from dotenv import load_dotenv
from supabase import create_client, Client


# Locate the backend/.env file
BASE_DIR = Path(__file__).resolve().parents[2]
ENV_PATH = BASE_DIR / ".env"

load_dotenv(ENV_PATH)

# Read Supabase credentials
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")


def get_supabase_client() -> Client:
    """
    Create and return a Supabase client.
    """

    if not SUPABASE_URL or not SUPABASE_KEY:
        raise ValueError(
            "Supabase URL or key is missing. Check backend/.env"
        )

    return create_client(
        SUPABASE_URL,
        SUPABASE_KEY
    )


# Create the Supabase client
supabase = get_supabase_client()
