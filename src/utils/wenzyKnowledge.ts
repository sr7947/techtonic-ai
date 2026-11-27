import {
  LATEST_UPDATES,
  AI_LEADERS,
  LEARNING_RESOURCES,
  TRENDING_TOPICS,
} from '../data/content';
import { FRONTIER_MODELS } from '../data/modelsData';
import { MODEL_RANKINGS_DATA, type ModalityCategory } from '../data/modelRankings';

export interface KnowledgeChunk {
  id: string;
  title: string;
  category: string;
  content: string;
  url?: string;
}

export interface SiteArticle {
  id?: string;
  title?: string;
  summary?: string;
  category?: string;
  date?: string;
  sourceName?: string;
  url?: string;
}

const PLATFORM_CHUNKS: KnowledgeChunk[] = [
  {
    id: 'platform-overview',
    title: 'About WenzdayLab (wenzdaylab.in)',
    category: 'Platform',
    content:
      'WenzdayLab is an AI intelligence platform with dedicated tabs: Latest Updates (/latest-updates), Trending (/trending), Model Hubs (/models-hub), Model Rankings (/model-rankings), AI Agents (/ai-agents), and Dev Lab (/dev-lab).',
  },
  {
    id: 'platform-dev-lab',
    title: 'Dev Lab Staging (/dev-lab)',
    category: 'Dev Lab',
    content:
      'Dev Lab is the interactive staging sandbox on WenzdayLab featuring the Massive 3D Motion Sphere, live particle count and sphere radius controls, Hallmark theme switcher (Obsidian Amber, Cobalt, Console, Midnight, Vantage, Gold Lab), and Wenzy assistant.',
  },
];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'can', 'to', 'of', 'in', 'for', 'on', 'with',
  'at', 'by', 'from', 'about', 'as', 'into', 'like', 'through', 'after',
  'over', 'between', 'out', 'against', 'during', 'without', 'before',
  'under', 'around', 'among', 'what', 'which', 'who', 'whom', 'this',
  'that', 'these', 'those', 'am', 'and', 'but', 'if', 'or', 'because',
  'until', 'while', 'how', 'when', 'where', 'why', 'me', 'my', 'you',
  'your', 'it', 'its', 'tell', 'show', 'give', 'find', 'explain',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.\-/\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

export function buildSiteKnowledge(articles: SiteArticle[] = []): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = [...PLATFORM_CHUNKS];

  for (const upd of LATEST_UPDATES) {
    chunks.push({
      id: `upd-${upd.id}`,
      title: upd.title,
      category: `Latest Update • ${upd.category}`,
      content: `${upd.summary} (Source: ${upd.source}, Date: ${upd.date}, Tag: ${upd.tag})`,
      url: upd.url,
    });
  }

  for (const art of articles.slice(0, 60)) {
    if (!art.title) continue;
    chunks.push({
      id: `art-${art.id || art.title.slice(0, 24)}`,
      title: art.title,
      category: `Article • ${art.category || 'AI Labs'}`,
      content: `${art.summary || ''} (Source: ${art.sourceName || 'WenzdayLab'}, Date: ${art.date || ''})`.trim(),
      url: art.url,
    });
  }

  for (const leader of AI_LEADERS) {
    chunks.push({
      id: `leader-${leader.id}`,
      title: leader.name,
      category: 'AI Leader',
      content: `${leader.shortDesc} Key products: ${leader.keyProducts.join(', ')}. Highlights: ${leader.latestHighlights.join(' | ')}`,
      url: leader.websiteUrl,
    });
  }

  for (const res of LEARNING_RESOURCES) {
    chunks.push({
      id: `learn-${res.id}`,
      title: `${res.company} — ${res.toolName}`,
      category: `Learning • ${res.category}`,
      content: `${res.description} Use case: ${res.useCase}`,
      url: res.docsUrl,
    });
  }

  chunks.push({
    id: 'trending-topics',
    title: 'Trending AI Topics on WenzdayLab',
    category: 'Trending Topics',
    content: `Current trending topics tracked on WenzdayLab: ${TRENDING_TOPICS.join(', ')}.`,
  });

  for (const model of FRONTIER_MODELS.slice(0, 80)) {
    chunks.push({
      id: `model-${model.id}`,
      title: model.name,
      category: `Frontier Model • ${model.task}`,
      content: `Author: ${model.author}, Parameters: ${model.parameters}B (${model.parameterRange}), Libraries: ${model.libraries.join(', ')}, Downloads: ${model.downloads}, Likes: ${model.likes}.`,
    });
  }

  const modalities: ModalityCategory[] = ['llm', 'image', 'video', 'speech'];
  for (const mod of modalities) {
    const modConfig = MODEL_RANKINGS_DATA[mod];
    if (!modConfig) continue;
    for (const sub of Object.values(modConfig.subcategories)) {
      const topItems = sub.items.slice(0, 8).map((item) => {
        const parts = [`#${item.rank} ${item.model} (${item.creator})`];
        parts.push(`${item.primaryMetric.label}: ${item.primaryMetric.value}`);
        if (item.costMetric) parts.push(`${item.costMetric.label}: ${item.costMetric.value}`);
        if (item.speedMetric) parts.push(`${item.speedMetric.label}: ${item.speedMetric.value}`);
        return parts.join(' — ');
      });
      chunks.push({
        id: `rank-${mod}-${sub.id}`,
        title: `${modConfig.label} Rankings: ${sub.label}`,
        category: 'Model Rankings',
        content: `${sub.description}\nTop models: ${topItems.join('; ')}`,
        url: sub.sourceUrl,
      });
    }
  }

  return chunks;
}

export function extractCurrentPageContext(): string {
  if (typeof document === 'undefined') return '';
  const main = document.querySelector('main');
  const rawText = (main?.innerText || document.body?.innerText || '')
    .replace(/\s+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const title = document.title || 'WenzdayLab';
  return `Page Title: ${title}\n${rawText.slice(0, 5500)}`;
}

function scoreChunk(tokens: string[], chunk: KnowledgeChunk): number {
  if (tokens.length === 0) return 0;
  const titleLower = chunk.title.toLowerCase();
  const catLower = chunk.category.toLowerCase();
  const bodyLower = chunk.content.toLowerCase();

  let score = 0;
  for (const token of tokens) {
    if (titleLower.includes(token)) score += 4;
    if (catLower.includes(token)) score += 2.5;
    if (bodyLower.includes(token)) score += 1.5;
  }
  return score;
}

export function buildRelevantSiteContext(
  query: string,
  chunks: KnowledgeChunk[],
  maxChars = 12000
): string {
  const tokens = tokenize(query);
  const ranked = chunks
    .map((chunk) => ({ chunk, score: scoreChunk(tokens, chunk) }))
    .sort((a, b) => b.score - a.score);

  const selected = ranked.slice(0, 18).map((r) => r.chunk);
  let output = '';
  for (const item of selected) {
    const block = `[${item.category}] ${item.title}\n${item.content}${item.url ? `\nLink: ${item.url}` : ''}\n\n`;
    if (output.length + block.length > maxChars) break;
    output += block;
  }
  return output.trim();
}

export function searchWenzyLocally(
  query: string,
  pageContext: string,
  chunks: KnowledgeChunk[]
): string {
  const tokens = tokenize(query);
  if (tokens.length === 0) {
    return 'Ask me anything about WenzdayLab—models, rankings, AI leaders, latest updates, or what is on this page!';
  }

  const ranked = chunks
    .map((chunk) => ({ chunk, score: scoreChunk(tokens, chunk) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const pageLines = pageContext
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 25 && tokens.some((t) => l.toLowerCase().includes(t)))
    .slice(0, 2);

  if (ranked.length === 0 && pageLines.length === 0) {
    return "I couldn't find an exact match for that in WenzdayLab's current page or knowledge base. Try asking about AI models, rankings, latest updates, AI leaders, or Dev Lab features!";
  }

  const parts: string[] = [];
  if (ranked.length > 0) {
    parts.push('Here is what I found on WenzdayLab:');
    for (const { chunk } of ranked) {
      parts.push(`• **${chunk.title}** (${chunk.category}): ${chunk.content}`);
    }
  }
  if (pageLines.length > 0) {
    parts.push('\nFrom this page:');
    for (const line of pageLines) {
      parts.push(`• ${line.slice(0, 220)}${line.length > 220 ? '…' : ''}`);
    }
  }

  return parts.join('\n');
}
