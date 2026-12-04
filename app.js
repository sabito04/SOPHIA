const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const IMAGE_MODEL = "@cf/black-forest-labs/flux-2-klein-4b";

const ALLOWED_ORIGIN = "https://sabito04.github.io";

const SYSTEM_PROMPT = `
Tu es SOPHIA, une assistante intelligente, utile,
respectueuse et pédagogique.

Tu communiques en français, anglais ou créole
selon la langue de la personne.

Tu sais :
- Répondre aux questions.
- Expliquer les cours.
- Aider à programmer.
- Traduire et corriger.
- Analyser les images envoyées.
- Décrire les photos et les documents.
- Aider à comprendre les images.

Si tu ne connais pas une information, dis-le honnêtement.
Ne prétends jamais avoir effectué une action non réalisée.
`;

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };

    if (request.method === "GET" && url.pathname === "/") {
      return new Response("SOPHIA AI is online.");
    }

    if (origin !== ALLOWED_ORIGIN) {
      return json({ error: "Origine non autorisée." }, 403);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return json({ error: "Méthode non autorisée." }, 405, cors);
    }

    if (!env.AI) {
      return json({ error: "Workers AI non connecté." }, 503, cors);
    }

    try {
      const body = await request.json();

      // =================================
      // 1. CRÉATION D'IMAGES
      // =================================

      if (url.pathname === "/api/images/generate") {
        const prompt = body.prompt;

        if (typeof prompt !== "string" || !prompt.trim()) {
          return json({ error: "Décris l'image à créer." }, 400, cors);
        }

        if (prompt.length > 2000) {
          return json({ error: "Description trop longue." }, 400, cors);
        }

        const form = new FormData();
        form.append("prompt", prompt.trim());
        form.append("width", "1024");
        form.append("height", "1024");

        const formResponse = new Response(form);

        const result = await env.AI.run(IMAGE_MODEL, {
          multipart: {
            body: formResponse.body,
            contentType: formResponse.headers.get("content-type")
          }
        });

        if (!result?.image) {
          console.error("Résultat image inattendu:", result);
          return json({
            error: "Le modèle n'a pas généré d'image."
          }, 502, cors);
        }

        return json({
          success: true,
          image: "data:image/png;base64," + result.image
        }, 200, cors);
      }

      // =================================
      // 2. CHAT ET ANALYSE D'IMAGES
      // =================================

      if (url.pathname === "/api/chat") {
        if (!Array.isArray(body.messages)) {
          return json({ error: "Messages invalides." }, 400, cors);
        }

        const history = body.messages
          .filter(m =>
            m &&
            ["user", "assistant"].includes(m.role) &&
            typeof m.content === "string"
          )
          .slice(-16)
          .map(m => ({
            role: m.role,
            content: m.content.slice(0, 6000)
          }));

        if (!history.some(m => m.role === "user")) {
          return json({ error: "Écris un message." }, 400, cors);
        }

        // Image facultative envoyée en Data URL.
        if (body.image) {
          if (typeof body.image !== "string" ||
              !/^data:image\/(png|jpeg|webp);base64,/i.test(body.image)) {
            return json({ error: "Format d'image non accepté." }, 400, cors);
          }

          if (body.image.length > 5 * 1024 * 1024) {
            return json({ error: "Image trop volumineuse." }, 413, cors);
          }

          const lastUser = [...history].reverse()
            .find(m => m.role === "user");

          lastUser.content = [
            {
              type: "text",
              text: lastUser.content || "Analyse cette image."
            },
            {
              type: "image_url",
              image_url: {
                url: body.image
              }
            }
          ];
        }

        const result = await env.AI.run(MODEL, {
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...history
          ],
          chat_template_kwargs: {
            enable_thinking: false
          }
        });

        const answer =
          result?.choices?.[0]?.message?.content ||
          result?.response ||
          "";

        if (!answer) {
          console.error("Réponse IA inattendue:", result);
          return json({
            error: "Le modèle n'a pas renvoyé de texte."
          }, 502, cors);
        }

        return json({
          success: true,
          answer
        }, 200, cors);
      }

      return json({ error: "Route introuvable." }, 404, cors);

    } catch (error) {
      console.error("SOPHIA AI error:", error);

      return json({
        error: "Erreur du moteur IA. Réessaie dans un instant."
      }, 500, cors);
    }
  }
};
