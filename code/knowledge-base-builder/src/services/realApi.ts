// Real API client. Talks to the local backend proxy (server/index.mjs),
// which holds the Tavily / OpenAI / Serper keys server-side.

export interface ScrapeResult {
  links: string[];
  content: string;
  title: string;
}

export interface FormatResult {
  formattedContent: string;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request to ${path} failed (${res.status})`);
  }
  return data as T;
}

export const scrapeUrl = (url: string, mode: "single" | "domain") =>
  postJson<ScrapeResult>("/api/scrape", { url, mode });

export const formatContent = (url: string, content: string, format: string) =>
  postJson<FormatResult>("/api/format", { url, content, format });
