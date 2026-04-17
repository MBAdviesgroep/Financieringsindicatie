import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const {
      typeKlant,
      doel,
      typeVastgoed,
      locatie,
      ltv,
      lastenquote,
      financierbaarheid,
      renteIndicatie,
      sterkePunten,
      aandachtspunten
    } = req.body || {};

    const response = await client.responses.create({
      model: "gpt-5.4-mini",
      input: [
        {
          role: "system",
          content: `
Je bent een ervaren adviseur vastgoedfinanciering van MB Adviesgroep.

Schrijf kort, professioneel en helder in het Nederlands.
Gebruik de aangeleverde cijfers en standaarduitkomsten als uitgangspunt.
Verzin geen nieuwe berekeningen.
Doe geen harde toezeggingen.
Houd het compact, zakelijk en klantgericht.
`
        },
        {
          role: "user",
          content: `
Maak op basis van onderstaande gegevens een eerste financieringsindicatie.

Gegevens:
- Type klant: ${typeKlant || ""}
- Doel: ${doel || ""}
- Type vastgoed: ${typeVastgoed || ""}
- Locatie: ${locatie || ""}
- LTV: ${ltv || ""}
- Lastenquote: ${lastenquote || ""}
- Financierbaarheid: ${financierbaarheid || ""}
- Rente-indicatie: ${renteIndicatie || ""}
- Sterke punten: ${(sterkePunten || []).join(" | ")}
- Aandachtspunten: ${(aandachtspunten || []).join(" | ")}

Geef alleen output volgens het schema.
`
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "mb_financieringsadvies",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              intro: {
                type: "string"
              },
              sterke_punten: {
                type: "array",
                items: { type: "string" }
              },
              aandachtspunten: {
                type: "array",
                items: { type: "string" }
              },
              conclusie: {
                type: "string"
              }
            },
            required: ["intro", "sterke_punten", "aandachtspunten", "conclusie"]
          }
        }
      }
    });

    const content = response.output_text;
    const parsed = JSON.parse(content);

    return res.status(200).json(parsed);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "AI-aanvraag mislukt"
    });
  }
}
