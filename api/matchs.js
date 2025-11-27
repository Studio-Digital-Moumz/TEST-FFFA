// api/matchs.js
export default async function handler(req, res) {
  // --- 1. SÉCURITÉ CORS (Autoriser Webflow) ---
  res.setHeader("Access-Control-Allow-Origin", "*"); // Mettre 'https://www.fffa.org' en prod
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Répondre tout de suite aux requêtes de vérification du navigateur
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // --- 2. CONFIGURATION ---
  // La clé est stockée dans Vercel (Environment Variables), pas ici !
  const TOKEN = process.env.FFFA_API_TOKEN;

  // URL Cible (Pour le test : JSONPlaceholder)
  // En prod, tu mettras l'URL de l'API E-Licence ici
  const TARGET_URL = "https://jsonplaceholder.typicode.com/users";

  try {
    // --- 3. APPEL API ---
    const response = await fetch(TARGET_URL, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        // Décommente la ligne ci-dessous quand tu auras la vraie API FFFA
        // 'Authorization': `Bearer ${TOKEN}`
      },
    });

    if (!response.ok) {
      throw new Error(`Erreur API Source: ${response.status}`);
    }

    const data = await response.json();

    // --- 4. CACHE (Performance) ---
    // s-maxage=60 : Vercel garde la réponse 60 secondes (les 15k visiteurs ne tapent pas la FFFA)
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=30");

    // --- 5. RÉPONSE ---
    return res.status(200).json(data);
  } catch (error) {
    console.error("Proxy Error:", error);
    return res.status(500).json({
      error: "Erreur lors de la récupération des données",
      details: error.message,
    });
  }
}
