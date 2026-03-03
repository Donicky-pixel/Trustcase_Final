import os
import jwt
from jwt import PyJWKClient
from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv

load_dotenv()

security = HTTPBearer()

# Usually format is https://<project>.clerk.accounts.dev
CLERK_ISSUER_URL = os.environ.get("CLERK_ISSUER_URL")
if not CLERK_ISSUER_URL:
    raise ValueError("CLERK_ISSUER_URL is missing in environment variables.")

# Clerk's JWKS endpoint
jwks_url = f"{CLERK_ISSUER_URL.rstrip('/')}/.well-known/jwks.json"

# PyJWKClient automatically caches the keys
jwk_client = PyJWKClient(jwks_url)

def verify_clerk_token(credentials: HTTPAuthorizationCredentials = Security(security)) -> dict:
    """
    Verifies the Clerk JWT token from the Authorization header
    and returns the decoded payload.
    """
    token = credentials.credentials
    try:
        unverified_header = jwt.get_unverified_header(token)
        signing_key = jwk_client.get_signing_key(unverified_header["kid"])
        
        # Decode and verify the JWT
        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            # If you want to verify audience (aud), pass audience="YOUR_AUDIENCE"
            options={"verify_aud": False},
            leeway=60
        )
        
        return payload
        
    except jwt.PyJWKClientError as e:
        print(f"--- DEBUG AUTH ERROR: JWK Client Error --- {str(e)}")
        raise HTTPException(status_code=401, detail=f"JWK Client Error: {str(e)}")
    except jwt.ExpiredSignatureError:
        print("--- DEBUG AUTH ERROR: Token has expired ---")
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.DecodeError as e:
        print(f"--- DEBUG AUTH ERROR: Invalid Token --- {str(e)}")
        raise HTTPException(status_code=401, detail=f"Invalid Token: {str(e)}")
    except Exception as e:
        print(f"--- DEBUG AUTH ERROR: Unauthorized --- Type: {type(e).__name__}, Msg: {str(e)}")
        raise HTTPException(status_code=401, detail=f"Unauthorized: {str(e)}")
