import { routing } from "../../i18n/routing";
import { listPosts } from "../../lib/blog-content";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yuricunha.com";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET() {
  const locale = routing.defaultLocale;
  const posts = await listPosts(locale);

  const items = posts
    .map(
      (post) => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${BASE}/blog/${post.slug}</link>
      <guid>${BASE}/blog/${post.slug}</guid>
      <description>${escapeXml(post.summary)}</description>
      ${post.date ? `<pubDate>${new Date(post.date).toUTCString()}</pubDate>` : ""}
    </item>`,
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Yuri Cunha</title>
    <link>${BASE}</link>
    <description>Blog posts by Yuri Cunha</description>
    <language>${locale}</language>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
