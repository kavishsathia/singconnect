import OpenAI from "openai";

let _openai: OpenAI | null = null;
function getOpenAI() {
  if (!_openai) _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return _openai;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await getOpenAI().embeddings.create({
    model: "text-embedding-3-small",
    input: text.slice(0, 8000),
  });
  return response.data[0].embedding;
}

export function buildUserEmbeddingText(user: {
  bio: string;
  interests: string[];
  location: string;
}): string {
  const parts = [user.bio, user.interests.join(", "), user.location].filter(Boolean);
  return parts.join(". ");
}

export function buildRallyEmbeddingText(rally: {
  title: string;
  description: string;
  category: string;
}): string {
  return `${rally.title}. ${rally.description}. Category: ${rally.category}`;
}
