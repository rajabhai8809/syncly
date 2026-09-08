/*
 * Syncly Socket.IO authentication helper
 *
 * Socket.IO runs outside the Next.js route handler, so we authenticate
 * the browser connection by forwarding its HTTP-only session cookie to
 * Auth.js' existing /api/auth/session endpoint.
 *
 * IMPORTANT:
 * - The browser never sends a userId.
 * - The server derives identity from the authenticated session.
 * - Do not replace this with client-provided userId/token data.
 */

const SESSION_PATH = "/api/auth/session";

function getRequestOrigin() {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.AUTH_URL ||
    "";

  if (configured) {
    return configured.replace(/\/$/, "");
  }

  const port = Number(process.env.PORT) || 3000;
  return `http://127.0.0.1:${port}`;
}

function getCookieHeader(socket) {
  const headers = socket?.handshake?.headers;
  if (!headers) return "";

  const cookie = headers.cookie;

  if (Array.isArray(cookie)) {
    return cookie.join("; ");
  }

  return typeof cookie === "string" ? cookie : "";
}

export async function authenticateSocket(socket) {
  const cookie = getCookieHeader(socket);

  if (!cookie) {
    return {
      authenticated: false,
      code: "AUTHENTICATION_REQUIRED",
      message: "Authentication required.",
    };
  }

  const sessionUrl = `${getRequestOrigin()}${SESSION_PATH}`;

  try {
    const response = await fetch(sessionUrl, {
      method: "GET",
      headers: {
        accept: "application/json",
        cookie,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        authenticated: false,
        code: "AUTHENTICATION_FAILED",
        message: "Unable to verify your Syncly session.",
      };
    }

    const session = await response.json().catch(() => null);
    const userId =
      typeof session?.user?.id === "string"
        ? session.user.id.trim()
        : "";

    if (!userId) {
      return {
        authenticated: false,
        code: "AUTHENTICATION_REQUIRED",
        message: "Authentication required.",
      };
    }

    return {
      authenticated: true,
      user: {
        id: userId,
        name:
          typeof session.user.name === "string"
            ? session.user.name
            : "",
        email:
          typeof session.user.email === "string"
            ? session.user.email
            : "",
        image:
          typeof session.user.image === "string"
            ? session.user.image
            : null,
      },
    };
  } catch (error) {
    console.error("SOCKET_AUTH_SESSION_ERROR:", error);

    return {
      authenticated: false,
      code: "AUTHENTICATION_UNAVAILABLE",
      message: "Unable to verify your Syncly session.",
    };
  }
}
