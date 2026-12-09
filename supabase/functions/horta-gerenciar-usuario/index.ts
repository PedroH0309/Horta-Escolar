import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const PROJECT_URL = Deno.env.get("SUPABASE_URL") ?? "";
const DEFAULT_ORIGINS = [
  "https://horta-escolar-pedroh-2026.onrender.com",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

function readKeyMap(name: string): Record<string, string> {
  const raw = Deno.env.get(name);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

const PUBLISHABLE_KEY =
  readKeyMap("SUPABASE_PUBLISHABLE_KEYS").default ??
  Deno.env.get("SUPABASE_ANON_KEY") ??
  "";

const SECRET_KEY =
  readKeyMap("SUPABASE_SECRET_KEYS").default ??
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
  "";

const configuredOrigins = (Deno.env.get("HORTA_ALLOWED_ORIGINS") ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const ALLOWED_ORIGINS = new Set(
  configuredOrigins.length ? configuredOrigins : DEFAULT_ORIGINS,
);

function responseHeaders(origin: string | null): HeadersInit {
  const allowedOrigin = origin && ALLOWED_ORIGINS.has(origin)
    ? origin
    : "https://horta-escolar-pedroh-2026.onrender.com";

  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };
}

function jsonResponse(status: number, value: unknown, origin: string | null) {
  return new Response(JSON.stringify(value), {
    status,
    headers: responseHeaders(origin),
  });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin");

  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return new Response("Origin não autorizada", { status: 403 });
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: responseHeaders(origin) });
  }

  if (request.method !== "POST") {
    return jsonResponse(405, { message: "Método não permitido" }, origin);
  }

  if (!PROJECT_URL || !PUBLISHABLE_KEY || !SECRET_KEY) {
    return jsonResponse(503, { message: "Configuração administrativa indisponível" }, origin);
  }

  const authorization = request.headers.get("Authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) {
    return jsonResponse(401, { message: "Autenticação obrigatória" }, origin);
  }

  try {
    const userResponse = await fetch(`${PROJECT_URL}/auth/v1/user`, {
      headers: {
        apikey: PUBLISHABLE_KEY,
        Authorization: authorization,
      },
    });

    if (!userResponse.ok) {
      return jsonResponse(401, { message: "Sessão inválida" }, origin);
    }

    const account = await userResponse.json();
    if (!account?.id) {
      return jsonResponse(401, { message: "Sessão inválida" }, origin);
    }

    const profileResponse = await fetch(
      `${PROJECT_URL}/rest/v1/horta_profiles?select=papel&user_id=eq.${encodeURIComponent(account.id)}`,
      {
        headers: {
          apikey: PUBLISHABLE_KEY,
          Authorization: authorization,
        },
      },
    );

    if (!profileResponse.ok) {
      return jsonResponse(403, { message: "Permissão não confirmada" }, origin);
    }

    const profiles = await profileResponse.json();
    if (profiles?.[0]?.papel !== "gestor") {
      return jsonResponse(403, { message: "Somente o administrador pode criar usuários" }, origin);
    }

    let input: { action?: string; password?: string };
    try {
      input = await request.json();
    } catch {
      return jsonResponse(400, { message: "Corpo JSON inválido" }, origin);
    }

    if (input.action !== "create_seller") {
      return jsonResponse(400, { message: "Ação inválida" }, origin);
    }

    if (typeof input.password !== "string" || input.password.length < 12 || input.password.length > 128) {
      return jsonResponse(400, { message: "A senha precisa ter entre 12 e 128 caracteres" }, origin);
    }

    const adminHeaders: Record<string, string> = {
      apikey: SECRET_KEY,
      "Content-Type": "application/json",
    };

    // Legacy JWT service_role keys must also be sent as a Bearer token.
    // New sb_secret keys are accepted only in the apikey header.
    if (!SECRET_KEY.startsWith("sb_secret_")) {
      adminHeaders.Authorization = `Bearer ${SECRET_KEY}`;
    }

    const createResponse = await fetch(`${PROJECT_URL}/auth/v1/admin/users`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({
        email: "usuario123@horta-escolar.example",
        password: input.password,
        email_confirm: true,
        user_metadata: { name: "Usuário de vendas" },
      }),
    });

    const created = await createResponse.json();
    if (!createResponse.ok) {
      const message = created?.message ?? created?.msg ?? created?.error_description ?? "Não foi possível criar a conta de vendas";
      return jsonResponse(createResponse.status === 422 ? 409 : 400, { message }, origin);
    }

    return jsonResponse(201, { ok: true, login: "usuario123", user_id: created.id }, origin);
  } catch {
    return jsonResponse(500, { message: "Falha ao configurar usuário" }, origin);
  }
});
