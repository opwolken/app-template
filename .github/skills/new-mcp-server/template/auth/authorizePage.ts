/**
 * The HTML served at GET /mcp/authorize. It signs the user in with the SAME
 * sign-in as the website, then POSTs the resulting ID token (plus the original
 * OAuth params) to /mcp/authorize/approve, which mints the auth code and returns
 * the redirect back to the MCP client.
 *
 * We use the Firebase **compat** SDK from the CDN with the public web config
 * embedded below. The compat scripts share one global `firebase` namespace,
 * which avoids the dual-registry pitfall of loading the modular SDK as separate
 * CDN bundles (`getAuth(app)` → "undefined is not an object 't.app'"). The
 * config is NOT a secret — it's the same values shipped to every browser. Google
 * sign-in uses popup first (desktop) and falls back to redirect (mobile); the
 * redirect returns to this same URL, which re-renders with the same params.
 *
 * ⚠️ Replace FIREBASE_CONFIG with your project's public web config, and adjust
 * the provider if you don't use Google sign-in.
 */

/** The OAuth params carried through the login page to the approve call. */
export type AuthorizeParams = {
  client_id: string;
  redirect_uri: string;
  state?: string;
  code_challenge: string;
  code_challenge_method?: string;
  scope?: string;
  resource?: string;
};

/** Safe-embed JSON in a <script> by escaping the closing-tag sequence. */
function embedJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

const FIREBASE_VERSION = "10.12.5";

/** ⚠️ Replace with your project's public Firebase web config. */
const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const APP_NAME = "App";

export function renderAuthorizePage(params: AuthorizeParams): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>Connect — ${APP_NAME}</title>
<style>
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100dvh; display: grid; place-items: center;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
    background: #f5f5f7; color: #111; padding: 24px;
  }
  .card {
    width: 100%; max-width: 380px; background: #fff;
    border: 1px solid #e4e4e7; border-radius: 16px;
    box-shadow: 0 4px 16px rgba(0,0,0,.06); padding: 28px 24px; text-align: center;
  }
  h1 { font-size: 1.3rem; margin: 0 0 6px; }
  p { margin: 0 0 20px; color: #6e6e76; font-size: .95rem; line-height: 1.4; }
  button {
    width: 100%; padding: 13px 16px; font-size: 1rem; font-weight: 600;
    cursor: pointer; border: 1px solid #111; border-radius: 10px;
    background: #111; color: #fff;
  }
  button:disabled { opacity: .6; cursor: progress; }
  .status { margin-top: 16px; font-size: .9rem; min-height: 1.2em; }
  .error { color: #b3261e; }
</style>
</head>
<body>
  <div class="card">
    <h1>Connect ${APP_NAME}</h1>
    <p>Sign in to grant the client access to your account.</p>
    <button id="signin">Sign in with Google</button>
    <div class="status" id="status"></div>
  </div>
<script src="https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-auth-compat.js"></script>
<script>
(function () {
  var params = ${embedJson(params)};
  var statusEl = document.getElementById("status");
  var btn = document.getElementById("signin");
  function setStatus(msg, isError) {
    statusEl.textContent = msg || "";
    statusEl.className = "status" + (isError ? " error" : "");
  }

  if (!window.firebase || !firebase.initializeApp) {
    setStatus("Firebase SDK failed to load. Refresh the page.", true);
    return;
  }
  if (!firebase.apps.length) {
    firebase.initializeApp(${embedJson(FIREBASE_CONFIG)});
  }
  var auth = firebase.auth();
  var provider = new firebase.auth.GoogleAuthProvider();

  function finish(user) {
    setStatus("Granting access…");
    return user.getIdToken().then(function (idToken) {
      var body = Object.assign({ idToken: idToken }, params);
      return fetch("/mcp/authorize/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.ok && data.location) { window.location.href = data.location; return; }
        setStatus(data.error || "Failed to connect.", true);
        btn.disabled = false;
      });
    });
  }

  // Handle the return leg of a mobile redirect sign-in.
  auth.getRedirectResult().then(function (result) {
    if (result && result.user) { return finish(result.user); }
  }).catch(function (e) { setStatus((e && e.message) || String(e), true); });

  btn.addEventListener("click", function () {
    btn.disabled = true;
    setStatus("Signing in…");
    auth.signInWithPopup(provider)
      .then(function (cred) { return finish(cred.user); })
      .catch(function () {
        // Popups are unreliable on mobile / in-app browsers → full-page redirect.
        auth.signInWithRedirect(provider).catch(function (e2) {
          setStatus((e2 && e2.message) || String(e2), true);
          btn.disabled = false;
        });
      });
  });
})();
</script>
</body>
</html>`;
}
