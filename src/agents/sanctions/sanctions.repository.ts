import pool from "@/lib/db/client";

export const sanctionsRepository = {
  async fuzzySearch(names: string[]): Promise<
    {
      name: string;
      matched_entry: string;
      source: string;
      similarity: number;
      entry_type: string;
    }[]
  > {
    const results: {
      name: string;
      matched_entry: string;
      source: string;
      similarity: number;
      entry_type: string;
    }[] = [];

    for (const name of names) {
      const { rows } = await pool.query(
        `SELECT name, source, entry_type,
          ts_rank(to_tsvector('english', name), plainto_tsquery('english', $1)) as similarity
         FROM sanctions_entries
         WHERE to_tsvector('english', name) @@ plainto_tsquery('english', $1)
            OR EXISTS (
              SELECT 1 FROM unnest(aliases) alias
              WHERE alias ILIKE $2
            )
         ORDER BY similarity DESC
         LIMIT 5`,
        [name, `%${name}%`],
      );
      results.push(
        ...rows.map((r) => ({
          name,
          matched_entry: r.name,
          source: r.source,
          similarity: parseFloat(r.similarity) || 0.5,
          entry_type: r.entry_type,
        })),
      );
    }
    return results;
  },
};
