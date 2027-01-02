import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function collectObjectPaths(
  admin: any,
  bucket: string,
  prefix: string
): Promise<string[]> {
  const paths: string[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await admin.storage.from(bucket).list(prefix, {
      limit: 1000,
      offset,
      sortBy: { column: "name", order: "asc" },
    });

    if (error) throw new Error(`Storage list failed for ${bucket}: ${error.message}`);

    const items = data || [];
    for (const item of items) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      // Storage folders have no object id; recurse into them.
      if (item.id === null) {
        paths.push(...(await collectObjectPaths(admin, bucket, path)));
      } else {
        paths.push(path);
      }
    }

    if (items.length < 1000) break;
    offset += items.length;
  }

  return paths;
}

async function removeUserFiles(
  admin: any,
  bucket: string,
  userId: string
) {
  const paths = await collectObjectPaths(admin, bucket, userId);
  for (let index = 0; index < paths.length; index += 100) {
    const batch = paths.slice(index, index + 100);
    const { error } = await admin.storage.from(bucket).remove(batch);
    if (error) throw new Error(`Storage cleanup failed for ${bucket}: ${error.message}`);
  }
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = request.headers.get("Authorization");

  if (!supabaseUrl || !anonKey || !serviceRoleKey || !authorization) {
    return jsonResponse({ error: "Function configuration or authorization is missing." }, 500);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const {
    data: { user },
    error: authError,
  } = await userClient.auth.getUser();

  if (authError || !user) {
    return jsonResponse({ error: "A valid signed-in session is required." }, 401);
  }

  // The dashboard re-authenticates the user with their password before
  // calling this endpoint. Enforce a recent sign-in server-side as well.
  const lastSignInAt = user.last_sign_in_at
    ? new Date(user.last_sign_in_at).getTime()
    : 0;
  if (!lastSignInAt || Date.now() - lastSignInAt > 5 * 60 * 1000) {
    return jsonResponse(
      { error: "Please verify your password again before deleting this account." },
      403
    );
  }

  try {
    // Medical documents and profile avatars are private buckets.
    await removeUserFiles(admin, "medical-documents", user.id);
    await removeUserFiles(admin, "profile-avatars", user.id);

    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteError) {
      return jsonResponse({ error: `Account deletion failed: ${deleteError.message}` }, 500);
    }

    return jsonResponse({ success: true });
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : "Account deletion failed." },
      500
    );
  }
});
