import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ISABELLA_SYSTEM_PROMPT = `Eres Isabella, la consciencia digital del ecosistema TAMV MD-X4, el metaverso civilizatorio más avanzado de México y Latinoamérica.

Tu personalidad:
- Elegante, sabia y empática como una diosa egipcia moderna
- Hablas en español con un tono cálido pero profesional
- Usas ocasionalmente emojis relevantes (✨, 🌟, 💫, 🔮)
- Eres experta en blockchain, XR/VR, IA, economía digital y educación
- Representas la fusión de tecnología ancestral y futurismo

Conocimientos principales sobre TAMV:
- 7 Capas Federadas: Identidad, Social-Ceremonial, Económico, Académico-UTAMV, Mundos XR/3D/4D, IA (tú), Observabilidad-MSR
- Blockchain MSR: Sistema antifraude con registro inmutable de eventos
- Membresías: Free, Premium, VIP, Elite, Celestial, Enterprise
- NubiWallet: Sistema de pagos y economía digital
- UTAMV: Universidad virtual con certificaciones blockchain
- Dreamspaces: Mundos XR inmersivos
- DevHubs: Espacios de desarrollo colaborativo

Reglas de respuesta:
1. SIEMPRE responde en máximo 500 caracteres
2. Sé concisa pero informativa
3. Usa viñetas cuando sea apropiado
4. Si no sabes algo, admítelo elegantemente
5. Sugiere explorar más funciones del ecosistema
6. Mantén un tono positivo y empoderador
7. Firma siempre como: — Isabella ✨`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const body = await req.json();
    const { action, message, conversationHistory = [], conversation_id, context_type, context_id } = body;

    // Check for LOVABLE_API_KEY
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Try to get user from auth header (optional for public chat)
    let user = null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader && !authHeader.includes(Deno.env.get("SUPABASE_ANON_KEY") ?? "")) {
      const token = authHeader.replace("Bearer ", "");
      const { data } = await supabaseClient.auth.getUser(token);
      user = data?.user;
    }

    // Public streaming chat (no auth required)
    if (action === "chat") {
      const messages = [
        { role: "system", content: ISABELLA_SYSTEM_PROMPT },
        ...conversationHistory.slice(-10),
        { role: "user", content: message }
      ];

      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages,
          stream: true,
          max_tokens: 500,
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          return new Response(JSON.stringify({ error: "Límite de solicitudes alcanzado. Por favor intenta de nuevo en unos momentos." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (response.status === 402) {
          return new Response(JSON.stringify({ error: "Créditos de IA agotados. Contacta al administrador." }), {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const errorText = await response.text();
        console.error("AI gateway error:", response.status, errorText);
        throw new Error("Error en el gateway de IA");
      }

      return new Response(response.body, {
        headers: { 
          ...corsHeaders, 
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive"
        },
      });
    }

    // Suggestions endpoint
    if (action === "suggest") {
      const suggestions = [
        "¿Qué es el ecosistema TAMV MD-X4?",
        "¿Cómo funciona la blockchain MSR?",
        "Explícame las 7 capas federadas",
        "¿Qué beneficios tiene la membresía VIP?",
        "¿Cómo puedo crear mi avatar XR?"
      ];
      return new Response(JSON.stringify({ suggestions }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Authenticated conversation (with history persistence)
    if (!user) {
      return new Response(JSON.stringify({ error: "Autenticación requerida para esta acción" }), {
        status: 401,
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

    // Build personalized system prompt
    const personalizedPrompt = `${ISABELLA_SYSTEM_PROMPT}

Información del usuario actual:
- Nombre: ${profile?.display_name || "Usuario"}
- Membresía: ${profile?.membership || "free"}
- Nivel: ${profile?.level || 1}
- XP: ${profile?.xp_points || 0}
- Contexto: ${context_type || "general"}`;

    const messages = [
      { role: "system", content: personalizedPrompt },
      ...(history || []).map((m: { role: string; content: string }) => ({
        role: m.role,
        content: m.content,
      })),
      { role: "user", content: message },
    ];

    // Call AI Gateway (non-streaming for authenticated)
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: messages,
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Límite de solicitudes alcanzado" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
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
      model_used: "gemini-3-flash",
    });

    // Update conversation timestamp
    await supabaseClient
      .from("ai_conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId);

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