const OLLAMA_DEFAULT_HOST = "http://localhost:11434";

function normalizeBaseAddress(address?: string) {
  const raw = (address || OLLAMA_DEFAULT_HOST).trim();
  return raw.startsWith("http://") || raw.startsWith("https://")
    ? raw
    : `http://${raw}`;
}

function isLoopbackHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

export function buildOllamaBaseUrlCandidates(address?: string) {
  const primary = normalizeBaseAddress(address);
  const candidates = [primary];

  try {
    const parsed = new URL(primary);
    if (isLoopbackHost(parsed.hostname)) {
      parsed.hostname = "host.docker.internal";
      candidates.push(parsed.toString());
    }
  } catch {
    // Leave candidate list as-is if URL parsing fails.
  }

  return Array.from(new Set(candidates));
}
