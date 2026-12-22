// Blog articles live as Markdown files in /content/blog/<slug>.md (Arabic).
// Frontmatter (between the first two "---" lines) holds simple "key: value" pairs:
//   title, description, date (YYYY-MM-DD), updated, category, related (comma-separated /ac/ slugs)
// A section starting with "## أسئلة شائعة" is turned into the page FAQ (each "### " line is a
// question, the text under it is the answer) and FAQPage structured data.
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import type { FaqItem } from '@/lib/faq';

export interface Article {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated: string;
  category: string;
  related: string[];
  html: string;
  faq: FaqItem[];
  readMinutes: number;
}

const DIR = path.join(process.cwd(), 'content', 'blog');
const FAQ_HEADING = /^##\s+أسئلة شائعة\s*$/m;

export const CATEGORY_LABELS: Record<string, string> = {
  'buying-guide': 'دليل الشراء',
  comparison: 'مقارنات',
  maintenance: 'صيانة',
  'energy-saving': 'توفير الكهربا',
  tips: 'نصايح',
};

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m[2] };
}

function splitFaq(body: string): { main: string; faq: FaqItem[] } {
  const at = body.search(FAQ_HEADING);
  if (at < 0) return { main: body, faq: [] };
  const main = body.slice(0, at);
  const faqPart = body.slice(at).replace(FAQ_HEADING, '');
  const faq: FaqItem[] = [];
  for (const block of faqPart.split(/^###\s+/m).slice(1)) {
    const [q, ...rest] = block.split(/\r?\n/);
    const a = rest.join(' ').replace(/\s+/g, ' ').replace(/\*\*/g, '').trim();
    if (q.trim() && a) faq.push({ q: q.trim(), a });
  }
  return { main, faq };
}

function load(file: string): Article {
  const slug = file.replace(/\.md$/, '');
  const raw = fs.readFileSync(path.join(DIR, file), 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const { main, faq } = splitFaq(body);
  // Articles never carry their own H1: the page title is the only H1.
  const md = main.replace(/^#\s+/gm, '## ');
  const html = marked.parse(md, { async: false, gfm: true }) as string;
  const words = main.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: meta.title || slug,
    description: meta.description || '',
    date: meta.date || '2026-01-01',
    updated: meta.updated || meta.date || '2026-01-01',
    category: meta.category || 'tips',
    related: (meta.related || '').split(',').map((s) => s.trim()).filter(Boolean),
    html,
    faq,
    readMinutes: Math.max(2, Math.round(words / 180)),
  };
}

let cache: Article[] | null = null;

export function getAllArticles(): Article[] {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.md')) : [];
  cache = files.map(load).sort((a, b) => b.date.localeCompare(a.date));
  return cache;
}

export function getArticle(slug: string): Article | undefined {
  return getAllArticles().find((a) => a.slug === slug);
}

export function formatArabicDate(d: string): string {
  return new Date(d).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
}
