interface FirecrawlSearchHit {
  title?: string;
  description?: string;
  url?: string;
  markdown?: string;
}

interface FirecrawlSearchResponse {
  success?: boolean;
  error?: string;
  data?: {
    web?: FirecrawlSearchHit[];
    news?: FirecrawlSearchHit[];
  };
}

const MAX_MARKDOWN_CHARS = 500;

function formatHit(
  hit: FirecrawlSearchHit,
  label: "web" | "news",
): string {
  const prefix = label === "news" ? "[News] " : "";
  const title = hit.title ?? "Untitled";
  const description = hit.description ?? "";
  const url = hit.url ?? "";
  let line = `${prefix}${title}: ${description} (${url})`.trim();

  if (hit.markdown) {
    const excerpt = hit.markdown.slice(0, MAX_MARKDOWN_CHARS);
    const ellipsis = hit.markdown.length > MAX_MARKDOWN_CHARS ? "…" : "";
    line += `\nContent excerpt: ${excerpt}${ellipsis}`;
  }

  return line;
}

export async function executeWebSearch(query: string): Promise<string> {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    return `No search API configured. Simulated results for: ${query}`;
  }

  const res = await fetch("https://api.firecrawl.dev/v2/search", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      limit: 3,
      sources: [{ type: "web" }, { type: "news" }],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    return `Search failed (${res.status}): ${body.slice(0, 200)}`;
  }

  const data = (await res.json()) as FirecrawlSearchResponse;
  if (!data.success) {
    return `Search failed: ${data.error ?? "unknown error"}`;
  }

  const hits: { hit: FirecrawlSearchHit; label: "web" | "news" }[] = [
    ...(data.data?.web ?? []).map((hit) => ({ hit, label: "web" as const })),
    ...(data.data?.news ?? []).map((hit) => ({ hit, label: "news" as const })),
  ].slice(0, 6);

  if (hits.length === 0) {
    return "No results found";
  }

  return hits.map(({ hit, label }) => formatHit(hit, label)).join("\n\n");
}
