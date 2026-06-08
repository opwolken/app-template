/**
 * OAuth 2.1 / MCP discovery documents. The MCP server is an OAuth Resource
 * Server (RFC 9728 protected-resource metadata) that points at our own
 * Authorization Server (RFC 8414 metadata). Both are served from the same
 * function; the base URL is derived from the request so it works on the custom
 * domain, the *.web.app domain and localhost alike.
 */

/** The MCP resource URL clients must request a token for. */
export function resourceUrl(baseUrl: string): string {
  return `${baseUrl}/mcp`;
}

/** RFC 9728 — tells the client which authorization server protects this resource. */
export function protectedResourceMetadata(baseUrl: string) {
  return {
    resource: resourceUrl(baseUrl),
    authorization_servers: [baseUrl],
    bearer_methods_supported: ["header"],
  };
}

/** RFC 8414 — the authorization server's endpoints and capabilities. */
export function authorizationServerMetadata(baseUrl: string) {
  return {
    issuer: baseUrl,
    authorization_endpoint: `${baseUrl}/mcp/authorize`,
    token_endpoint: `${baseUrl}/mcp/token`,
    registration_endpoint: `${baseUrl}/mcp/register`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    scopes_supported: ["mcp"],
  };
}
