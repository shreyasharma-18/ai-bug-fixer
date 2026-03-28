from supabase import create_client, Client
from app.config import settings
import logging

def get_db() -> Client:
    if not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
        # Prevent crash if not mock-running or not set yet
        logging.warning("SUPABASE_URL or SUPABASE_KEY is missing!")
        return None
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
