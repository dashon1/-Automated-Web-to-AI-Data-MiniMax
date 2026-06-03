// Backend for Knowledge Base Builder.
// - Serves the built UI (dist) in production.
// - /api/scrape + /api/format power the web UI (proxied in dev).
// - /api/agent/build-kb is the agent-facing endpoint (bearer-token secured):
//   one call turns a URL into a finished knowledge-base document.
// API keys are read from env (Coolify on the VPS injects them); locally they
// fall back to the central AraM5 secrets file.
import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Local dev: load shared secrets (harmless no-op on the VPS where the file is absent).
dotenv.config({ path: "E:\\AraM5_2026_Core\\.openclaw\\secrets\\openclaw.env" });
dotenv.config(); // optional local .env override

const PORT = process.env.PORT || process.env.KB_PROXY_PORT || 4151;
const TAVILY_API_KEY = process.env.TAVILY_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const SERPER_API_KEY = process.env.SERPER_API_KEY;
const OPENAI_MODEL = process.env.KB_OPENAI_MODEL || "gpt-4o-mini";
const AGENT_API_KEY = process.env.AGENT_API_KEY; // required to call /api/agent/*

const app = express();
app.use(express.json({ limit: "2mb" }));

const ok = (v) => typeof v === "string" && v.length > 0;

// ---- Core logic (shared by UI routes and the agent route) -------------------

// Discover related pages on the same domain via Serper (Google) site: search.
async function discoverLinks(url) {
  const { hostname } = new URL(url);
  const domain = hostname.replace(/^www\./, "");
  if (!ok(SERPER_API_KEY)) return [url];
  try {
    const r = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: { "X-API-KEY": SERPER_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ q: `site:${domain}`, num: 10 }),
    });
    if (!r.ok) return [url];
    const data = await r.json();
    const links = (data.organic || [])
      .map((o) => o.link)
      .filter((l) => typeof l === "string" && l.includes(domain));
    return Array.from(new Set([url, ...links])).slice(0, 8);
  } catch {
    return [url];
  }
}

// Extract clean markdown content from one or more URLs via Tavily.
async function tavilyExtract(urls) {
  if (!ok(TAVILY_API_KEY)) throw new Error("TAVILY_API_KEY is not set on the server.");
  const r = await fetch("https://api.tavily.com/extract", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TAVILY_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ urls, extract_depth: "advanced", format: "markdown" }),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(`Tavily extract failed (${r.status}): ${t.slice(0, 300)}`);
  }
  const data = await r.json();
  return data.results || [];
}

async function runScrape(url, mode) {
  new URL(url); // validate
  const links = mode === "domain" ? await discoverLinks(url) : [url];
  const toExtract = mode === "domain" ? links.slice(0, 6) : [url];
  const results = await tavilyExtract(toExtract);
  if (!results.length) throw new Error("No content could be extracted from the URL.");
  const content = results
    .map((r) => `## Source: ${r.url}\n\n${(r.raw_content || "").trim()}`)
    .join("\n\n---\n\n");
  const title = new URL(url).hostname.replace(/^www\./, "");
  return { links, content, title };
}

async function runFormat(url, content, format) {
  if (!ok(OPENAI_API_KEY)) throw new Error("OPENAI_API_KEY is not set on the server.");
  const sys =
    "You are a knowledge-base builder. Convert the supplied raw web page content into a clean, " +
    "well-structured Markdown knowledge base document. Preserve all real facts (names, emails, phone " +
    "numbers, addresses, prices) EXACTLY as written in the source — never invent or substitute contact " +
    "details. Remove navigation, ads, cookie banners and boilerplate. Use clear headings and bullet lists. " +
    "Do not add information that is not present in the source.";
  const user = `Source URL: ${url}\nDesired output format: ${format || "markdown"}\n\nRAW CONTENT:\n${String(content).slice(0, 24000)}`;
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      temperature: 0.1,
      messages: [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
    }),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(`OpenAI failed (${r.status}): ${t.slice(0, 300)}`);
  }
  const data = await r.json();
  const formattedContent = data?.choices?.[0]?.message?.content?.trim();
  if (!formattedContent) throw new Error("OpenAI returned empty content.");
  return formattedContent;
}

// ---- Health -----------------------------------------------------------------

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    tavily: ok(TAVILY_API_KEY),
    openai: ok(OPENAI_API_KEY),
    serper: ok(SERPER_API_KEY),
    agent_auth: ok(AGENT_API_KEY),
    model: OPENAI_MODEL,
  });
});

// ---- UI routes (used by the browser via the Vite proxy) ---------------------

app.post("/api/scrape", async (req, res) => {
  try {
    const { url, mode } = req.body || {};
    if (!ok(url)) return res.status(400).json({ error: "Missing url" });
    res.json(await runScrape(url, mode));
  } catch (err) {
    res.status(500).json({ error: err?.message || "Scrape error" });
  }
});

app.post("/api/format", async (req, res) => {
  try {
    const { url, content, format } = req.body || {};
    if (!ok(content)) return res.status(400).json({ error: "Missing content" });
    res.json({ formattedContent: await runFormat(url, content, format) });
  } catch (err) {
    res.status(500).json({ error: err?.message || "Format error" });
  }
});

// ---- Agent API (bearer-token secured) ---------------------------------------
// Agents call this to "do a task": POST a URL, get back a finished KB document.
function requireAgentAuth(req, res, next) {
  if (!ok(AGENT_API_KEY)) {
    return res.status(503).json({ error: "Agent API disabled: AGENT_API_KEY not configured on server." });
  }
  const auth = req.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : req.get("x-api-key");
  if (token !== AGENT_API_KEY) {
    return res.status(401).json({ error: "Invalid or missing agent API key." });
  }
  next();
}

app.get("/api/agent/ping", requireAgentAuth, (_req, res) => {
  res.json({ ok: true, service: "knowledge-base-builder", capability: "build-kb" });
});

// POST /api/agent/build-kb
// body: { url: string, mode?: "single"|"domain", format?: "markdown"|"txt"|"json" }
// returns: { url, mode, format, fileName, links, content, formattedContent, wordCount, generatedAt }
app.post("/api/agent/build-kb", requireAgentAuth, async (req, res) => {
  try {
    const { url, mode = "single", format = "markdown" } = req.body || {};
    if (!ok(url)) return res.status(400).json({ error: "Missing 'url' in request body." });

    const scrape = await runScrape(url, mode);
    const formattedContent = await runFormat(url, scrape.content, format);
    const domain = new URL(url).hostname.replace(/^www\./, "");
    const fileName = `${domain.split(".")[0]}-knowledge-base.${format === "markdown" ? "md" : format}`;
    const wordCount = scrape.content.split(/\s+/).filter(Boolean).length;

    res.json({
      url,
      mode,
      format,
      fileName,
      links: scrape.links,
      content: scrape.content,
      formattedContent,
      wordCount,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err?.message || "build-kb failed" });
  }
});

// ---- Static UI (production) -------------------------------------------------
const distDir = path.resolve(__dirname, "..", "dist");
if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api\/).*/, (_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`[kb] listening on http://0.0.0.0:${PORT}`);
  console.log(
    `[kb] tavily=${ok(TAVILY_API_KEY)} openai=${ok(OPENAI_API_KEY)} serper=${ok(SERPER_API_KEY)} agent_auth=${ok(AGENT_API_KEY)} model=${OPENAI_MODEL} ui=${existsSync(distDir)}`
  );
});
