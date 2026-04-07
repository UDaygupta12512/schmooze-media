import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface IdeaRequest {
  title: string;
  description: string;
}

interface AnalysisResult {
  problem: string;
  customer: string;
  market: string;
  competitors: Array<{ name: string; differentiation: string }>;
  tech_stack: string[];
  risk_level: string;
  profitability_score: number;
  justification: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anthropicApiKey = Deno.env.get("ANTHROPIC_API_KEY");

    if (!anthropicApiKey) {
      return new Response(
        JSON.stringify({
          error: "ANTHROPIC_API_KEY not configured. Please add it to your Edge Function secrets.",
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    if (req.method === "POST") {
      const { title, description }: IdeaRequest = await req.json();

      if (!title || !description) {
        return new Response(
          JSON.stringify({ error: "Title and description are required" }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const prompt = `You are an expert startup consultant. Analyze the given startup idea and return a structured JSON object with the following fields: problem, customer, market, competitors, tech_stack, risk_level, profitability_score, justification.

Rules:
- Keep answers concise and realistic.
- 'competitors' should be an array of exactly 3 competitor objects, each with 'name' and 'differentiation' fields (one-line differentiation each).
- 'tech_stack' should be an array of 4–6 practical technologies for MVP.
- 'profitability_score' must be an integer between 0–100.
- 'risk_level' must be one of: "Low", "Medium", or "High".
- Return ONLY valid JSON, no markdown formatting or code blocks.

Input:
{
  "title": "${title.replace(/"/g, '\\"')}",
  "description": "${description.replace(/"/g, '\\"')}"
}`;

      const anthropicResponse = await fetch(
        "https://api.anthropic.com/v1/messages",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": anthropicApiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: "claude-3-5-sonnet-20241022",
            max_tokens: 2048,
            messages: [
              {
                role: "user",
                content: prompt,
              },
            ],
          }),
        }
      );

      if (!anthropicResponse.ok) {
        const errorText = await anthropicResponse.text();
        console.error("Anthropic API error:", errorText);
        return new Response(
          JSON.stringify({
            error: "Failed to analyze idea with AI",
            details: errorText,
          }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const anthropicData = await anthropicResponse.json();
      const analysisText = anthropicData.content[0].text;

      let analysis: AnalysisResult;
      try {
        analysis = JSON.parse(analysisText);
      } catch (parseError) {
        console.error("Failed to parse AI response:", parseError, analysisText);
        return new Response(
          JSON.stringify({
            error: "Failed to parse AI response",
            raw: analysisText,
          }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const { data: idea, error: dbError } = await supabase
        .from("ideas")
        .insert({
          title,
          description,
          problem: analysis.problem,
          customer: analysis.customer,
          market: analysis.market,
          competitors: analysis.competitors,
          tech_stack: analysis.tech_stack,
          risk_level: analysis.risk_level,
          profitability_score: analysis.profitability_score,
          justification: analysis.justification,
        })
        .select()
        .single();

      if (dbError) {
        console.error("Database error:", dbError);
        return new Response(
          JSON.stringify({ error: "Failed to save idea", details: dbError }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      return new Response(JSON.stringify(idea), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (req.method === "GET") {
      const url = new URL(req.url);
      const id = url.pathname.split("/").pop();

      if (id && id !== "analyze-idea") {
        const { data: idea, error: dbError } = await supabase
          .from("ideas")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (dbError) {
          return new Response(
            JSON.stringify({ error: "Failed to fetch idea", details: dbError }),
            {
              status: 500,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }

        if (!idea) {
          return new Response(JSON.stringify({ error: "Idea not found" }), {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        return new Response(JSON.stringify(idea), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: ideas, error: dbError } = await supabase
        .from("ideas")
        .select("*")
        .order("created_at", { ascending: false });

      if (dbError) {
        return new Response(
          JSON.stringify({ error: "Failed to fetch ideas", details: dbError }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      return new Response(JSON.stringify(ideas), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (req.method === "DELETE") {
      const url = new URL(req.url);
      const id = url.pathname.split("/").pop();

      if (!id || id === "analyze-idea") {
        return new Response(JSON.stringify({ error: "ID is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error: dbError } = await supabase
        .from("ideas")
        .delete()
        .eq("id", id);

      if (dbError) {
        return new Response(
          JSON.stringify({ error: "Failed to delete idea", details: dbError }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
