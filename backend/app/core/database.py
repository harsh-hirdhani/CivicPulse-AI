from supabase import create_client, Client

from app.core.supabase import SUPABASE_URL, SUPABASE_KEY


def get_authenticated_supabase(access_token: str) -> Client:
    """
    Create a Supabase client using the user's access token.
    Database queries will use the user's JWT, so RLS applies.
    """

    if not SUPABASE_URL or not SUPABASE_KEY:
        raise ValueError("Supabase credentials are missing.")

    if not access_token:
        raise ValueError("User access token is missing.")

    # Create the Supabase client using the publishable key.
    client = create_client(
        SUPABASE_URL,
        SUPABASE_KEY
    )

    # Attach the authenticated user's JWT to database requests.
    client.postgrest.auth(access_token)

    return client