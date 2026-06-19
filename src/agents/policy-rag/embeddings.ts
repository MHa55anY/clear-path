import getOpenAI from "@/lib/openai/client";
import pool from "@/lib/db/client";

export async function embedText(text: string): Promise<number[]> {
  const response = await getOpenAI().embeddings.create({
    model: process.env.EMBEDDING_MODEL ?? "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}

export async function findSimilarChunks(
  embedding: number[],
  limit = 3,
): Promise<{ content: string; source: string; score: number }[]> {
  const { rows } = await pool.query(
    `SELECT content, source,
      1 - (embedding <=> $1::vector) as score
     FROM policy_chunks
     ORDER BY embedding <=> $1::vector
     LIMIT $2`,
    [JSON.stringify(embedding), limit],
  );
  return rows.map((r) => ({
    content: r.content,
    source: r.source,
    score: parseFloat(r.score),
  }));
}
