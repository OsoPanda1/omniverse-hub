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
    const path = url.pathname.replace("/economy", "");

    // GET /wallet - Get user's wallet
    if (req.method === "GET" && path === "/wallet") {
      const { data: wallet, error } = await supabaseClient
        .from("wallets")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error) throw error;

      return new Response(
        JSON.stringify({ wallet }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // GET /transactions - Get user's transactions
    if (req.method === "GET" && path === "/transactions") {
      const limit = parseInt(url.searchParams.get("limit") || "20");
      const offset = parseInt(url.searchParams.get("offset") || "0");
      const type = url.searchParams.get("type");

      let query = supabaseClient
        .from("transactions")
        .select("*", { count: "exact" })
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (type) {
        query = query.eq("type", type);
      }

      const { data: transactions, error, count } = await query;

      if (error) throw error;

      return new Response(
        JSON.stringify({ transactions, total: count, limit, offset }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // POST /gift - Send a gift
    if (req.method === "POST" && path === "/gift") {
      const body = await req.json();
      const { recipient_id, amount, message } = body;

      if (!recipient_id || !amount || amount <= 0) {
        return new Response(JSON.stringify({ error: "Invalid gift parameters" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Get sender wallet
      const { data: senderWallet, error: walletError } = await supabaseClient
        .from("wallets")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (walletError || !senderWallet) {
        return new Response(JSON.stringify({ error: "Wallet not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (senderWallet.balance < amount) {
        return new Response(JSON.stringify({ error: "Insufficient balance" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Get recipient wallet
      const { data: recipientWallet, error: recipientError } = await supabaseClient
        .from("wallets")
        .select("*")
        .eq("user_id", recipient_id)
        .single();

      if (recipientError || !recipientWallet) {
        return new Response(JSON.stringify({ error: "Recipient not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Calculate fee (2%)
      const fee = amount * 0.02;
      const netAmount = amount - fee;

      // Deduct from sender
      await supabaseClient
        .from("wallets")
        .update({
          balance: senderWallet.balance - amount,
          total_spent: senderWallet.total_spent + amount,
        })
        .eq("id", senderWallet.id);

      // Add to recipient
      await supabaseClient
        .from("wallets")
        .update({
          balance: recipientWallet.balance + netAmount,
          total_earned: recipientWallet.total_earned + netAmount,
        })
        .eq("id", recipientWallet.id);

      // Create transaction record
      const { data: transaction, error: txError } = await supabaseClient
        .from("transactions")
        .insert({
          wallet_id: senderWallet.id,
          type: "gift",
          amount: amount,
          fee: fee,
          status: "completed",
          sender_id: user.id,
          recipient_id: recipient_id,
          metadata: { message },
          processed_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (txError) throw txError;

      // Log event
      await supabaseClient.rpc("log_event", {
        p_event_type: "economic",
        p_event_name: "GiftSent",
        p_aggregate_type: "transaction",
        p_aggregate_id: transaction.id,
        p_actor_id: user.id,
        p_payload: {
          recipient_id,
          amount,
          fee,
          net_amount: netAmount,
        },
      });

      // Create notification
      await supabaseClient.from("notifications").insert({
        user_id: recipient_id,
        type: "gift_received",
        title: "¡Has recibido un regalo!",
        content: message || `Has recibido ${netAmount} TAMV`,
        data: { transaction_id: transaction.id, amount: netAmount },
      });

      return new Response(
        JSON.stringify({
          success: true,
          transaction_id: transaction.id,
          amount_sent: amount,
          fee,
          net_amount: netAmount,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // POST /subscribe - Subscribe to a membership tier
    if (req.method === "POST" && path === "/subscribe") {
      const body = await req.json();
      const { tier } = body;

      const tierPrices: Record<string, number> = {
        premium: 9.99,
        vip: 29.99,
        elite: 99.99,
        celestial: 299.99,
      };

      if (!tierPrices[tier]) {
        return new Response(JSON.stringify({ error: "Invalid tier" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const price = tierPrices[tier];

      // Get wallet
      const { data: wallet, error: walletError } = await supabaseClient
        .from("wallets")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (walletError || !wallet) {
        return new Response(JSON.stringify({ error: "Wallet not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (wallet.balance < price) {
        return new Response(JSON.stringify({ error: "Insufficient balance" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Deduct from wallet
      await supabaseClient
        .from("wallets")
        .update({
          balance: wallet.balance - price,
          total_spent: wallet.total_spent + price,
        })
        .eq("id", wallet.id);

      // Create subscription
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);

      const { data: subscription, error: subError } = await supabaseClient
        .from("subscriptions")
        .insert({
          user_id: user.id,
          tier: tier,
          end_date: endDate.toISOString(),
          status: "active",
        })
        .select()
        .single();

      if (subError) throw subError;

      // Update user profile
      await supabaseClient
        .from("profiles")
        .update({ membership: tier })
        .eq("id", user.id);

      // Create transaction
      const { data: transaction } = await supabaseClient
        .from("transactions")
        .insert({
          wallet_id: wallet.id,
          type: "subscription",
          amount: price,
          status: "completed",
          sender_id: user.id,
          reference_type: "subscription",
          reference_id: subscription.id,
          processed_at: new Date().toISOString(),
        })
        .select()
        .single();

      // Log event
      await supabaseClient.rpc("log_event", {
        p_event_type: "economic",
        p_event_name: "SubscriptionStarted",
        p_aggregate_type: "subscription",
        p_aggregate_id: subscription.id,
        p_actor_id: user.id,
        p_payload: { tier, price },
      });

      return new Response(
        JSON.stringify({
          success: true,
          subscription,
          transaction_id: transaction?.id,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Economy Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
