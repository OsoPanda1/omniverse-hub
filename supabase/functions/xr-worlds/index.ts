import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const url = new URL(req.url);
    const path = url.pathname.replace("/xr-worlds", "");

    // GET / - List worlds
    if (req.method === "GET" && (path === "" || path === "/")) {
      const status = url.searchParams.get("status") || "active";
      const limit = parseInt(url.searchParams.get("limit") || "20");
      const offset = parseInt(url.searchParams.get("offset") || "0");

      const { data: worlds, error, count } = await supabaseClient
        .from("worlds")
        .select("*, profiles!owner_id(username, display_name, avatar_url)", { count: "exact" })
        .eq("status", status)
        .eq("is_public", true)
        .order("visit_count", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return new Response(
        JSON.stringify({ worlds, total: count, limit, offset }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // POST / - Create world
    if (req.method === "POST" && (path === "" || path === "/")) {
      const body = await req.json();

      const { data: world, error } = await supabaseClient
        .from("worlds")
        .insert({
          name: body.name,
          description: body.description,
          owner_id: user.id,
          thumbnail_url: body.thumbnail_url,
          is_public: body.is_public ?? true,
          max_users: body.max_users ?? 50,
          physics_config: body.physics_config ?? {},
          spawn_point: body.spawn_point ?? { x: 0, y: 0, z: 0 },
          environment_config: body.environment_config ?? {},
          access_tier: body.access_tier ?? "free",
        })
        .select()
        .single();

      if (error) throw error;

      // Log event
      await supabaseClient.rpc("log_event", {
        p_event_type: "world",
        p_event_name: "WorldCreated",
        p_aggregate_type: "world",
        p_aggregate_id: world.id,
        p_actor_id: user.id,
        p_payload: { world_name: world.name },
      });

      return new Response(
        JSON.stringify({ success: true, world }),
        { status: 201, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // GET /:id - Get world details
    if (req.method === "GET" && path.match(/^\/[a-f0-9-]{36}$/)) {
      const worldId = path.slice(1);

      const { data: world, error } = await supabaseClient
        .from("worlds")
        .select(`
          *,
          profiles!owner_id(username, display_name, avatar_url),
          scenes(*)
        `)
        .eq("id", worldId)
        .single();

      if (error) throw error;

      // Get active sessions
      const { data: sessions } = await supabaseClient
        .from("xr_sessions")
        .select("id, user_id, position, profiles(username, avatar_url)")
        .eq("world_id", worldId)
        .eq("status", "active");

      return new Response(
        JSON.stringify({ world, active_sessions: sessions || [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // POST /:id/join - Join a world session
    if (req.method === "POST" && path.match(/^\/[a-f0-9-]{36}\/join$/)) {
      const worldId = path.split("/")[1];
      const body = await req.json();

      // Check if world exists and has capacity
      const { data: world, error: worldError } = await supabaseClient
        .from("worlds")
        .select("id, name, max_users, current_users, spawn_point")
        .eq("id", worldId)
        .single();

      if (worldError || !world) {
        return new Response(JSON.stringify({ error: "World not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (world.current_users >= world.max_users) {
        return new Response(JSON.stringify({ error: "World is full" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // End any existing sessions
      await supabaseClient
        .from("xr_sessions")
        .update({ status: "ended", ended_at: new Date().toISOString() })
        .eq("user_id", user.id)
        .eq("status", "active");

      // Create new session
      const { data: session, error: sessionError } = await supabaseClient
        .from("xr_sessions")
        .insert({
          user_id: user.id,
          world_id: worldId,
          avatar_id: body.avatar_id,
          device_info: body.device_info || {},
          position: world.spawn_point,
          status: "active",
        })
        .select()
        .single();

      if (sessionError) throw sessionError;

      // Update world user count
      await supabaseClient
        .from("worlds")
        .update({ current_users: world.current_users + 1 })
        .eq("id", worldId);

      // Log event
      await supabaseClient.rpc("log_event", {
        p_event_type: "world",
        p_event_name: "UserJoinedWorld",
        p_aggregate_type: "world",
        p_aggregate_id: worldId,
        p_actor_id: user.id,
        p_payload: { session_id: session.id },
      });

      return new Response(
        JSON.stringify({
          success: true,
          session_id: session.id,
          spawn_point: world.spawn_point,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // POST /:id/leave - Leave a world session
    if (req.method === "POST" && path.match(/^\/[a-f0-9-]{36}\/leave$/)) {
      const worldId = path.split("/")[1];

      // End session
      const { data: session, error: sessionError } = await supabaseClient
        .from("xr_sessions")
        .update({ status: "ended", ended_at: new Date().toISOString() })
        .eq("user_id", user.id)
        .eq("world_id", worldId)
        .eq("status", "active")
        .select()
        .single();

      if (sessionError) throw sessionError;

      // Update world user count
      await supabaseClient.rpc("log_event", {
        p_event_type: "world",
        p_event_name: "UserLeftWorld",
        p_aggregate_type: "world",
        p_aggregate_id: worldId,
        p_actor_id: user.id,
        p_payload: { session_id: session?.id },
      });

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // PATCH /:id/position - Update position (realtime sync)
    if (req.method === "PATCH" && path.match(/^\/[a-f0-9-]{36}\/position$/)) {
      const worldId = path.split("/")[1];
      const body = await req.json();

      const { error } = await supabaseClient
        .from("xr_sessions")
        .update({
          position: body.position,
          rotation: body.rotation,
          last_heartbeat: new Date().toISOString(),
        })
        .eq("user_id", user.id)
        .eq("world_id", worldId)
        .eq("status", "active");

      if (error) throw error;

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("XR Worlds Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
