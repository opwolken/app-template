"""
Voorbeeld scraper. Fetcht een URL, trekt title + meta description, geeft
JSON terug. Vervang door je eigen domein-specifieke scraper.

Auth: callable-protected — vereist een geldig ID-token in Authorization
header. Permissioning gebeurt via custom claims (editor of admin).
"""
from __future__ import annotations
import json
from typing import Any

from firebase_functions import https_fn, options
from firebase_admin import auth as admin_auth
import urllib.request
import urllib.error
import re


def _verify_role(req: https_fn.Request, required: str = "editor") -> dict[str, Any]:
    auth_header = req.headers.get("Authorization", "")
    token = auth_header.removeprefix("Bearer ").strip()
    if not token:
        raise https_fn.HttpsError(https_fn.FunctionsErrorCode.UNAUTHENTICATED, "Missing token")
    decoded = admin_auth.verify_id_token(token)
    role = decoded.get("role")
    allowed = {
        "viewer": role in {"admin", "editor", "viewer"},
        "editor": role in {"admin", "editor"},
        "admin":  role == "admin",
    }[required]
    if not allowed:
        raise https_fn.HttpsError(https_fn.FunctionsErrorCode.PERMISSION_DENIED, "Insufficient role")
    return decoded


@https_fn.on_request(
    region="europe-west4",
    memory=options.MemoryOption.MB_512,
    timeout_sec=60,
    cors=options.CorsOptions(cors_origins="*", cors_methods=["POST"]),
)
def scrape_url(req: https_fn.Request) -> https_fn.Response:
    if req.method != "POST":
        return https_fn.Response("Method not allowed", status=405)

    try:
        _verify_role(req, required="editor")
    except https_fn.HttpsError as e:
        return https_fn.Response(str(e), status=401 if e.code.value == 16 else 403)

    body = req.get_json(silent=True) or {}
    url = body.get("url")
    if not isinstance(url, str) or not url.startswith(("http://", "https://")):
        return https_fn.Response("Invalid url", status=400)

    try:
        with urllib.request.urlopen(url, timeout=20) as resp:  # noqa: S310
            html = resp.read().decode("utf-8", errors="ignore")
    except (urllib.error.URLError, TimeoutError) as e:
        return https_fn.Response(f"Fetch failed: {e}", status=502)

    title = (re.search(r"<title>([^<]+)</title>", html, re.IGNORECASE) or [None, ""])[1].strip()
    desc_match = re.search(
        r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']+)["\']',
        html,
        re.IGNORECASE,
    )
    description = desc_match.group(1).strip() if desc_match else ""

    return https_fn.Response(
        json.dumps({"url": url, "title": title, "description": description}),
        status=200,
        headers={"Content-Type": "application/json"},
    )
