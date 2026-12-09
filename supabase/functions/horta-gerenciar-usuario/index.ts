import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const PROJECT_URL = Deno.env.get("SUPABASE_URL") ?? "";
const DEFAULT_ORIGINS = [
  "https://horta-escolar-pedroh-2026.onrender.com",
  "https://pedroh0309.github.io",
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
  .split(",").map((origin) => origin.trim()).filter(Boolean);
const ALLOWED_ORIGINS = new Set(
  configuredOrigins.length ? configuredOrigins : DEFAULT_ORIGINS,
);

function responseHeaders(origin: string | null): HeadersInit {
  const allowedOrigin = origin && ALLOWED_ORIGINS.has(origin)
    ? origin
    : "https://pedroh0309.github.io";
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
  return new Response(JSON.stringify(value), { status, headers: responseHeaders(origin) });
}

function adminHeaders(prefer?: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: SECRET_KEY,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  // Supabase legacy service_role keys are JWTs. New sb_secret keys are not.
  if (!SECRET_KEY.startsWith("sb_secret_")) {
    headers.Authorization = `Bearer ${SECRET_KEY}`;
  }
  if (prefer) headers.Prefer = prefer;
  return headers;
}

async function readJson(response: Response): Promise<any> {
  const raw = await response.text();
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return { message: raw }; }
}

async function listAuthorizedUsers(): Promise<Array<Record<string, unknown>>> {
  const authUsers: any[] = [];
  for (let page = 1; page <= 20; page++) {
    const response = await fetch(
      `${PROJECT_URL}/auth/v1/admin/users?page=${page}&per_page=100`,
      { headers: adminHeaders() },
    );
    const payload = await readJson(response);
    if (!response.ok) throw new Error("Não foi possível consultar as contas do Auth.");
    const users = Array.isArray(payload?.users) ? payload.users : [];
    authUsers.push(...users);
    if (users.length < 100) break;
  }

  const profiles: any[] = [];
  for (let offset = 0; offset < 20000; offset += 1000) {
    const response = await fetch(
      `${PROJECT_URL}/rest/v1/horta_profiles?select=user_id,nome,papel&order=nome.asc&limit=1000&offset=${offset}`,
      { headers: adminHeaders() },
    );
    const rows = await readJson(response);
    if (!response.ok || !Array.isArray(rows)) {
      throw new Error("Não foi possível consultar os perfis dos usuários.");
    }
    profiles.push(...rows);
    if (rows.length < 1000) break;
  }

  const byId = new Map(authUsers.map((account) => [account.id, account]));
  return profiles.map((profile) => {
    const account = byId.get(profile.user_id);
    return {
      user_id: profile.user_id,
      nome: profile.nome,
      email: account?.email ?? null,
      papel: profile.papel,
      created_at: account?.created_at ?? null,
    };
  }).sort((a, b) => String(a.nome).localeCompare(String(b.nome), "pt-BR"));
}

async function deleteAuthUser(userId: string): Promise<void> {
  await fetch(`${PROJECT_URL}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    method: "DELETE",
    headers: adminHeaders(),
  });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin");
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return jsonResponse(403, { message: "Origin não autorizada" }, origin);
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
      headers: { apikey: PUBLISHABLE_KEY, Authorization: authorization },
    });
    if (!userResponse.ok) return jsonResponse(401, { message: "Sessão inválida" }, origin);
    const account = await readJson(userResponse);
    if (!account?.id) return jsonResponse(401, { message: "Sessão inválida" }, origin);

    const profileResponse = await fetch(
      `${PROJECT_URL}/rest/v1/horta_profiles?select=papel&user_id=eq.${encodeURIComponent(account.id)}&limit=1`,
      { headers: { apikey: PUBLISHABLE_KEY, Authorization: authorization } },
    );
    if (!profileResponse.ok) return jsonResponse(403, { message: "Permissão não confirmada" }, origin);
    const ownProfiles = await readJson(profileResponse);
    if (ownProfiles?.[0]?.papel !== "gestor") {
      return jsonResponse(403, { message: "Somente o administrador pode gerenciar usuários" }, origin);
    }

    let input: {
      action?: string;
      name?: string;
      email?: string;
      password?: string;
      role?: string;
    };
    try { input = await request.json(); } catch {
      return jsonResponse(400, { message: "Corpo JSON inválido" }, origin);
    }

    if (input.action === "list_users") {
      const users = await listAuthorizedUsers();
      return jsonResponse(200, { users }, origin);
    }

    if (input.action !== "create_user") {
      return jsonResponse(400, { message: "Ação inválida" }, origin);
    }

    const name = typeof input.name === "string" ? input.name.trim() : "";
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const password = input.password;
    const role = input.role;

    if (!name || name.length > 90) {
      return jsonResponse(400, { message: "Informe um nome com até 90 caracteres" }, origin);
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse(400, { message: "Informe um e-mail válido" }, origin);
    }
    if (typeof password !== "string" || password.length < 12 || password.length > 128) {
      return jsonResponse(400, { message: "A senha precisa ter entre 12 e 128 caracteres" }, origin);
    }
    if (role !== "gestor" && role !== "integrante") {
      return jsonResponse(400, { message: "Permissão inválida" }, origin);
    }

    const createResponse = await fetch(`${PROJECT_URL}/auth/v1/admin/users`, {
      method: "POST",
      headers: adminHeaders(),
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        user_metadata: { name },
      }),
    });
    const created = await readJson(createResponse);
    if (!createResponse.ok || !created?.id) {
      const message = created?.message ?? created?.msg ?? created?.error_description ??
        "Não foi possível criar a conta. Verifique se o e-mail já está cadastrado.";
      return jsonResponse(createResponse.status === 422 ? 409 : 400, { message }, origin);
    }

    // The current Auth trigger only creates profiles for emails in the private
    // allowlist. Upsert here so each invited user receives their selected role.
    const createdProfileResponse = await fetch(
      `${PROJECT_URL}/rest/v1/horta_profiles?on_conflict=user_id`,
      {
        method: "POST",
        headers: adminHeaders("resolution=merge-duplicates,return=representation"),
        body: JSON.stringify({ user_id: created.id, nome: name, papel: role }),
      },
    );
    const profileResult = await readJson(createdProfileResponse);
    if (!createdProfileResponse.ok) {
      await deleteAuthUser(created.id);
      return jsonResponse(500, {
        message: "A conta foi criada no Auth, mas não foi possível configurar o perfil. A operação foi revertida.",
      }, origin);
    }

    return jsonResponse(201, {
      ok: true,
      user: { user_id: created.id, nome: name, email, papel: role },
    }, origin);
  } catch (error) {
    console.error("horta-gerenciar-usuario", error);
    return jsonResponse(500, { message: "Falha ao gerenciar usuários" }, origin);
  }
});
