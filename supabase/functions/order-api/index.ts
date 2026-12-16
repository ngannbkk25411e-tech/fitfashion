import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}");
const publishableKey = publishableKeys.default ?? Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const legacyServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
const serviceRoleKey = legacyServiceRoleKey || secretKeys.default || "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
  "Vary": "Origin"
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);

  if (!supabaseUrl || !publishableKey || !serviceRoleKey) {
    console.error("Order API is missing a required Supabase environment key.");
    return jsonResponse({ error: "Order service is not configured." }, 500);
  }

  // The browser uses the public publishable key. The database secret stays in this function.
  const callerKey = req.headers.get("apikey") ?? "";
  if (callerKey !== publishableKey) {
    return jsonResponse({ error: "Invalid API key." }, 401);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const action = body.action;
  let functionName: string;
  let args: Record<string, unknown>;

  if (action === "create-proof-upload-url") {
    if (!body.payload || typeof body.payload !== "object" || Array.isArray(body.payload)) {
      return jsonResponse({ error: "Missing proof upload details." }, 400);
    }
    const payload = body.payload as Record<string, unknown>;
    const fileType = typeof payload.fileType === "string" ? payload.fileType : "";
    const fileSize = Number(payload.fileSize);
    const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
    if (!extensions[fileType] || !Number.isInteger(fileSize) || fileSize < 1 || fileSize > 5 * 1024 * 1024) {
      return jsonResponse({ error: "Upload a JPG, PNG or WebP image no larger than 5 MB." }, 400);
    }
    const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const path = "proofs/" + crypto.randomUUID() + "." + extensions[fileType];
    const { data, error } = await admin.storage.from("payment-proofs").createSignedUploadUrl(path, { upsert: false });
    if (error || !data?.token) {
      console.error("Could not create a payment proof upload URL:", error);
      return jsonResponse({ error: "We could not prepare a secure proof upload. Please try again." }, 500);
    }
    return jsonResponse({ upload: { path, token: data.token } });
  } else if (action === "create-order") {
    if (!body.payload || typeof body.payload !== "object" || Array.isArray(body.payload)) {
      return jsonResponse({ error: "Missing order details." }, 400);
    }

    const suppliedToken = (req.headers.get("authorization") ?? "").match(/^Bearer\s+(.+)$/i)?.[1];
    // Supabase clients send the public anon/publishable key as Authorization when no user session exists.
    // Treat that key as a guest request; only verify a distinct bearer token as a signed-in user.
    const accessToken = suppliedToken && suppliedToken !== publishableKey ? suppliedToken : undefined;
    let authenticatedUserId: string | null = null;

    if (accessToken) {
      // Validate an optional session token. Never trust a user ID sent by the browser.
      const authResponse = await fetch(supabaseUrl + "/auth/v1/user", {
        method: "GET",
        headers: {
          "apikey": publishableKey,
          "Authorization": "Bearer " + accessToken
        }
      });
      if (!authResponse.ok) {
        return jsonResponse({ error: "Your session has expired. Please sign in again." }, 401);
      }

      const authenticatedUser = await authResponse.json().catch(() => null);
      if (!authenticatedUser || typeof authenticatedUser.id !== "string") {
        return jsonResponse({ error: "We could not verify your account. Please sign in again." }, 401);
      }
      authenticatedUserId = authenticatedUser.id;
    }

    const payload = body.payload as Record<string, unknown>;
    if (!Array.isArray(payload.p_items) || payload.p_items.length === 0 || payload.p_items.length > 30) {
      return jsonResponse({ error: "Invalid order items." }, 400);
    }

    if (payload.p_payment_method === "bank_transfer") {
      const proofPath = typeof payload.p_transfer_proof_path === "string" ? payload.p_transfer_proof_path : "";
      if (!/^proofs\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(proofPath)) {
        return jsonResponse({ error: "A valid transfer screenshot is required before placing a bank-transfer order." }, 400);
      }
      const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const proofName = proofPath.slice(proofPath.lastIndexOf("/") + 1);
      const { data: proofFiles, error: proofListError } = await admin.storage
        .from("payment-proofs")
        .list("proofs", { limit: 100, search: proofName });
      if (proofListError || !proofFiles?.some((file) => file.name === proofName)) {
        return jsonResponse({ error: "The transfer screenshot could not be verified in storage. Please upload it again." }, 400);
      }
      functionName = "place_fitfashion_order_with_proof";
      args = { ...payload, p_user_id: authenticatedUserId, p_transfer_proof_path: proofPath };
    } else {
      functionName = "place_fitfashion_order";
      args = { ...payload, p_user_id: authenticatedUserId };
    }
  } else if (action === "track-order") {
    const orderNumber = typeof body.orderNumber === "string" ? body.orderNumber.trim().toUpperCase() : "";
    if (!/^FF-\d{8}-[A-F0-9]{12}$/.test(orderNumber)) {
      return jsonResponse({ error: "Enter a valid Fitfashion Order ID." }, 400);
    }
    functionName = "track_fitfashion_order";
    args = { p_order_number: orderNumber };
  } else {
    return jsonResponse({ error: "Unsupported order action." }, 400);
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "apikey": serviceRoleKey
  };
  // Legacy service-role JWTs are accepted through Authorization. New secret keys must be sent only as apikey.
  if (legacyServiceRoleKey) headers.Authorization = "Bearer " + legacyServiceRoleKey;

  try {
    const response = await fetch(supabaseUrl + "/rest/v1/rpc/" + functionName, {
      method: "POST",
      headers,
      body: JSON.stringify(args)
    });
    const result = await response.json().catch(() => null);

    if (!response.ok) {
      const message = typeof result?.message === "string"
        ? result.message
        : typeof result?.details === "string"
          ? result.details
          : "The order request could not be completed.";
      return jsonResponse({ error: message }, 400);
    }

    return action === "create-order"
      ? jsonResponse({ order: result })
      : jsonResponse({ orders: result });
  } catch (error) {
    console.error("Order API request failed:", error);
    return jsonResponse({ error: "Order service is temporarily unavailable." }, 502);
  }
});
