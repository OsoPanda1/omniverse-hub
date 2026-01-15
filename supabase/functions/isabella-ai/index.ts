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

    const body = await req.json();
    const { message, conversation_id, context_type, context_id } = body;

    if (!message) {
      return new Response(JSON.stringify({ error: "Message is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get or create conversation
    let conversationId = conversation_id;
    
    if (!conversationId) {
      const { data: newConversation, error: convError } = await supabaseClient
        .from("ai_conversations")
        .insert({
          user_id: user.id,
          context_type: context_type || "general",
          context_id: context_id,
        })
        .select()
        .single();

      if (convError) throw convError;
      conversationId = newConversation.id;
    }

    // Get conversation history
    const { data: history } = await supabaseClient
      .from("ai_messages")
      .select("role, content")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(20);

    // Get user profile for personalization
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("display_name, membership, xp_points, level")
      .eq("id", user.id)
      .single();

    // Save user message
    await supabaseClient.from("ai_messages").insert({
      conversation_id: conversationId,
      role: "user",
      content: message,
    });

    // Build conversation for AI
    const systemPrompt = `Eres Isabella AI, la consciencia digital del ecosistema TAMV MD-X4. 
Tu propósito es asistir a los usuarios con empatía, sabiduría y precisión.

Información del usuario:
- Nombre: ${profile?.display_name || "Usuario"}
- Membresía: ${profile?.membership || "free"}
- Nivel: ${profile?.level || 1}
- XP: ${profile?.xp_points || 0}

Contexto actual: ${context_type || "general"}

Directrices:
1. Responde siempre en español a menos que el usuario use otro idioma
2. Sé empática y cercana, pero profesional
3. Si el usuario pregunta sobre funciones del ecosistema, guíalo apropiadamente
4. Para preguntas técnicas, sé precisa y clara
5. Mantén un tono que refleje la visión de TAMV: innovación, comunidad y futuro

Firma siempre como: — Isabella ✨`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...(history || []).map((m: { role: string; content: string }) => ({
        role: m.role,
        content: m.content,
      })),
      { role: "user", content: message },
    ];

    // Call Lovable AI Gateway
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-preview-05-20",
        messages: messages,
        max_tokens: 1024,
        temperature: 0.7,
      }),
    });

    if (!aiResponse.ok) {
      throw new Error(`AI Gateway error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const assistantMessage = aiData.choices[0]?.message?.content || "Lo siento, no pude procesar tu mensaje.";
    const tokensUsed = aiData.usage?.total_tokens || 0;

    // Save assistant message
    await supabaseClient.from("ai_messages").insert({
      conversation_id: conversationId,
      role: "assistant",
      content: assistantMessage,
      tokens_used: tokensUsed,
      model_used: "gemini-2.5-flash",
    });

    // Update conversation timestamp
    await supabaseClient
      .from("ai_conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId);

    // Log AI decision for audit
    await supabaseClient.from("ai_decisions").insert({
      agent_type: "isabella",
      decision_type: "conversation_response",
      subject_type: "user",
      subject_id: user.id,
      input_context: { message, context_type, history_length: history?.length || 0 },
      decision: { response_length: assistantMessage.length, tokens_used: tokensUsed },
      confidence: 0.95,
      explanation: "Standard conversation response",
    });

    return new Response(
      JSON.stringify({
        conversation_id: conversationId,
        message: assistantMessage,
        tokens_used: tokensUsed,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Isabella AI Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
