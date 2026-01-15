import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface MSREventPayload {
  event_type: string;
  event_name: string;
  aggregate_type: string;
  aggregate_id: string;
  payload: Record<string, unknown>;
}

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
    const path = url.pathname.replace("/msr-bridge", "");

    // POST /log - Log an event
    if (req.method === "POST" && path === "/log") {
      const body: MSREventPayload = await req.json();
      
      const { data: event, error } = await supabaseClient
        .from("event_store")
        .insert({
          event_type: body.event_type,
          event_name: body.event_name,
          aggregate_type: body.aggregate_type,
          aggregate_id: body.aggregate_id,
          actor_id: user.id,
          payload: body.payload,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      // Generate event hash
      const eventHash = await generateHash(JSON.stringify(event));

      return new Response(
        JSON.stringify({
          success: true,
          event_id: event.id,
          sequence_number: event.sequence_number,
          hash: eventHash,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // GET /verify/:id - Verify an event
    if (req.method === "GET" && path.startsWith("/verify/")) {
      const eventId = path.replace("/verify/", "");
      
      const { data: event, error } = await supabaseClient
        .from("event_store")
        .select("*, msr_event_links(*, msr_batches(*))")
        .eq("id", eventId)
        .single();

      if (error) throw error;

      const eventHash = await generateHash(JSON.stringify(event));
      const isVerified = event.msr_event_links?.length > 0;

      return new Response(
        JSON.stringify({
          event,
          hash: eventHash,
          is_verified: isVerified,
          batch: event.msr_event_links?.[0]?.msr_batches || null,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // GET /audit/:subject - Get audit trail for a subject
    if (req.method === "GET" && path.startsWith("/audit/")) {
      const subjectId = path.replace("/audit/", "");
      const subjectType = url.searchParams.get("type") || "profile";
      
      const { data: events, error } = await supabaseClient
        .from("event_store")
        .select("*")
        .eq("aggregate_id", subjectId)
        .eq("aggregate_type", subjectType)
        .order("created_at", { ascending: true });

      if (error) throw error;

      return new Response(
        JSON.stringify({
          subject_id: subjectId,
          subject_type: subjectType,
          events_count: events.length,
          timeline: events,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // POST /batch - Create a new MSR batch
    if (req.method === "POST" && path === "/batch") {
      // Check if user is admin
      const { data: profile } = await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Get pending events
      const { data: pendingEvents, error: fetchError } = await supabaseClient
        .from("event_store")
        .select("*")
        .eq("status", "pending")
        .order("sequence_number", { ascending: true })
        .limit(100);

      if (fetchError) throw fetchError;
      if (!pendingEvents?.length) {
        return new Response(
          JSON.stringify({ message: "No pending events to batch" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Calculate merkle root
      const eventHashes = await Promise.all(
        pendingEvents.map((e) => generateHash(JSON.stringify(e)))
      );
      const merkleRoot = await generateHash(eventHashes.join(""));
      const eventsHash = await generateHash(JSON.stringify(pendingEvents));

      // Get previous batch hash
      const { data: lastBatch } = await supabaseClient
        .from("msr_batches")
        .select("block_hash")
        .order("batch_number", { ascending: false })
        .limit(1)
        .single();

      const previousHash = lastBatch?.block_hash || "GENESIS";

      // Create batch
      const blockHash = await generateHash(
        `${previousHash}${merkleRoot}${eventsHash}${Date.now()}`
      );

      const { data: batch, error: batchError } = await supabaseClient
        .from("msr_batches")
        .insert({
          previous_hash: previousHash,
          merkle_root: merkleRoot,
          events_count: pendingEvents.length,
          events_hash: eventsHash,
          block_hash: blockHash,
          status: "confirmed",
          confirmed_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (batchError) throw batchError;

      // Link events to batch
      const links = pendingEvents.map((event, index) => ({
        event_id: event.id,
        batch_id: batch.id,
        position_in_batch: index,
        event_hash: eventHashes[index],
      }));

      await supabaseClient.from("msr_event_links").insert(links);

      // Update events status
      await supabaseClient
        .from("event_store")
        .update({ status: "verified", processed_at: new Date().toISOString() })
        .in("id", pendingEvents.map((e) => e.id));

      return new Response(
        JSON.stringify({
          success: true,
          batch_id: batch.id,
          batch_number: batch.batch_number,
          block_hash: blockHash,
          events_processed: pendingEvents.length,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("MSR Bridge Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function generateHash(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest("SHA-256", dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}
