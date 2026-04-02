export interface UrlContext {
  url: string;
  title: string;
  description: string;
  snippet: string;
}

const URL_REGEX = /(https?:\/\/[^\s]+)/i;

export function extractUrl(input: string): string | null {
  const match = input.match(URL_REGEX);
  if (!match) {
    return null;
  }

  try {
    return new URL(match[1]).toString();
  } catch {
    return null;
  }
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function capture(pattern: RegExp, text: string): string {
  const match = text.match(pattern);
  return match?.[1]?.trim() ?? "";
}

export async function fetchUrlContext(url: string): Promise<UrlContext | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "StartupPostmortemBot/1.0"
      },
      signal: controller.signal,
      cache: "no-store"
    });

    if (!response.ok) {
      return null;
    }

    const html = await response.text();
    const title = capture(/<title[^>]*>([^<]+)<\/title>/i, html);
    const description =
      capture(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i, html) ||
      capture(/<meta\s+content=["']([^"']+)["']\s+name=["']description["']/i, html);

    const snippet = stripHtml(html).slice(0, 6000);

    return {
      url,
      title,
      description,
      snippet
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
