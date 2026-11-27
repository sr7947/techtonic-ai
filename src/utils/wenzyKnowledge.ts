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
  const main = document.querySelector('main') || document.body;
  const headings = Array.from(main?.querySelectorAll('h1, h2, h3') || [])
    .map((el) => (el as HTMLElement).innerText.trim())
    .filter(Boolean)
    .slice(0, 8);
  const cards = Array.from(main?.querySelectorAll('article h3, .glass-panel h3') || [])
    .map((el) => (el as HTMLElement).innerText.trim())
    .filter(Boolean)
    .slice(0, 10);
  const rawText = (main?.innerText || '')
    .replace(/\s+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  let context = `Page Title: ${document.title || 'WenzdayLab'}\n`;
  if (headings.length > 0) context += `Headings on page: ${headings.join(' • ')}\n`;
  if (cards.length > 0) context += `Items/Cards visible: ${cards.join(' • ')}\n`;
  context += `\n${rawText.slice(0, 5000)}`;
  return context;
}

function scoreChunk(tokens: string[], chunk: KnowledgeChunk): number {
  if (tokens.length === 0) return 0;
  const titleLower = chunk.title.toLowerCase();
  const catLower = chunk.category.toLowerCase();
  const bodyLower = chunk.content.toLowerCase();

  let score = 0;
  for (const token of tokens) {
    if (titleLower.includes(token)) score += 5;
    if (catLower.includes(token)) score += 3;
    if (bodyLower.includes(token)) score += 1.5;
  }
  return score;
}

export function searchWenzyLocally(
  query: string,
  pageContext: string,
  chunks: KnowledgeChunk[],
  currentPath = '/'
): string {
  const cleanQ = query.trim().toLowerCase();
  const tokens = tokenize(query);

  if (!cleanQ || tokens.length === 0) {
    return "Hi! I'm **Wenzy**. Ask me anything about this site—rankings, latest news, Dev Lab, or whatever is on your screen right now.";
  }

  // 1. Natural Greetings
  if (
    cleanQ === 'hi' ||
    cleanQ === 'hello' ||
    cleanQ === 'hey' ||
    cleanQ === 'who are you' ||
    cleanQ.includes('who are you') ||
    cleanQ.includes('what is wenzy')
  ) {
    return (
      "Hi! I'm **Wenzy**, your on-page assistant for WenzdayLab. I answer questions directly from the live data on this website with **zero delay and zero cost**.\n\n" +
      "Ask me anything like:\n" +
      "• *Which LLM is ranked #1?*\n" +
      "• *What's the latest update on Gemini?*\n" +
      "• *What can I do in Dev Lab?*\n" +
      "• *What is on this page?*"
    );
  }

  // 2. "What is on this page?" / "Explain this page"
  if (
    cleanQ.includes('this page') ||
    cleanQ.includes('what am i looking at') ||
    cleanQ.includes('explain this page') ||
    cleanQ.includes('where am i') ||
    cleanQ.includes('current page')
  ) {
    if (currentPath === '/dev-lab') {
      return (
        "You are on the **Dev Lab** page (`/dev-lab`). It features the **Massive 3D Motion Sphere** with dynamic particle physics, live sliders to adjust particle count (1,000 to 50,000) and sphere radius (0.8x to 2.5x), plus the Hallmark theme engine (Obsidian Amber, Cobalt, etc.)."
      );
    }
    if (currentPath === '/model-rankings') {
      return (
        "You are on the **Model Rankings** page (`/model-rankings`). It displays unbiased quality, speed, and cost benchmark leaderboards across LLMs, Image generators, Video synthesis, and Realtime Audio engines synchronized with Artificial Analysis."
      );
    }
    if (currentPath === '/models-hub') {
      return (
        "You are on the **Model Hubs** page (`/models-hub`), where you can explore weights, parameter sizes, architecture details, and community downloads for leading open and frontier models like DeepSeek, Qwen, Kimi, and Laguna."
      );
    }
    if (currentPath === '/trending') {
      return (
        "You are on the **Trending** page (`/trending`), which shows live curated developer tweets and announcements categorized by technical hashtags (#AI, #Agents, #Models, #Coding)."
      );
    }
    return (
      "You are on the **Latest Updates** portal (`/latest-updates`), which aggregates verified announcements and release notes directly from 43+ official AI company blogs and research laboratories with a 7-day recency filter."
    );
  }

  // 3. Straightforward Rankings / Benchmarks Answers
  if (
    cleanQ.includes('rank') ||
    cleanQ.includes('#1') ||
    cleanQ.includes('number 1') ||
    cleanQ.includes('top model') ||
    cleanQ.includes('top llm') ||
    cleanQ.includes('best llm') ||
    cleanQ.includes('best model') ||
    cleanQ.includes('leader') ||
    cleanQ.includes('leaderboard') ||
    cleanQ.includes('quality index')
  ) {
    const qualitySub = MODEL_RANKINGS_DATA.llm?.subcategories?.quality;
    const top1 = qualitySub?.items?.[0];
    const top2 = qualitySub?.items?.[1];
    const top3 = qualitySub?.items?.[2];

    if (top1) {
      return (
        `**${top1.model}** by **${top1.creator}** is currently ranked **#1** on WenzdayLab with a **Quality Index of ${top1.primaryMetric.value}**.` +
        (top2 && top3
          ? ` It is followed by **${top2.model}** at #2 (${top2.primaryMetric.value}) and **${top3.model}** at #3 (${top3.primaryMetric.value}).`
          : '') +
        `\n\n🔗 [View all benchmarks on Model Rankings](/model-rankings)`
      );
    }
  }

  // 4. Latest Updates & Specific Lab Announcements (Gemini, OpenAI, Anthropic, DeepSeek, etc.)
  const mentionsGemini = cleanQ.includes('gemini') || cleanQ.includes('deepmind');
  const mentionsOpenAI = cleanQ.includes('openai') || cleanQ.includes('gpt');
  const mentionsAnthropic = cleanQ.includes('anthropic') || cleanQ.includes('claude');
  const mentionsDeepSeek = cleanQ.includes('deepseek');
  const mentionsGeneralNews =
    cleanQ.includes('latest update') ||
    cleanQ.includes('latest news') ||
    cleanQ.includes("what's new") ||
    cleanQ.includes('recent update') ||
    cleanQ.includes('announcement');

  if (mentionsGemini || mentionsOpenAI || mentionsAnthropic || mentionsDeepSeek || mentionsGeneralNews) {
    const newsChunks = chunks.filter(
      (c) => c.category.includes('Latest Update') || c.category.includes('Article')
    );

    let filtered = newsChunks;
    let labLabel = '';

    if (mentionsGemini) {
      filtered = newsChunks.filter(
        (c) =>
          c.title.toLowerCase().includes('gemini') ||
          c.title.toLowerCase().includes('deepmind') ||
          c.content.toLowerCase().includes('deepmind')
      );
      labLabel = 'Gemini / Google DeepMind';
    } else if (mentionsOpenAI) {
      filtered = newsChunks.filter(
        (c) =>
          c.title.toLowerCase().includes('openai') ||
          c.title.toLowerCase().includes('gpt') ||
          c.content.toLowerCase().includes('openai')
      );
      labLabel = 'OpenAI';
    } else if (mentionsAnthropic) {
      filtered = newsChunks.filter(
        (c) =>
          c.title.toLowerCase().includes('anthropic') ||
          c.title.toLowerCase().includes('claude') ||
          c.content.toLowerCase().includes('anthropic')
      );
      labLabel = 'Anthropic';
    } else if (mentionsDeepSeek) {
      filtered = newsChunks.filter(
        (c) =>
          c.title.toLowerCase().includes('deepseek') ||
          c.content.toLowerCase().includes('deepseek')
      );
      labLabel = 'DeepSeek';
    }

    if (filtered.length > 0) {
      const topArticle = filtered[0];
      const secondArticle = filtered[1];

      let reply = `The latest update on **${labLabel || 'WenzdayLab'}** is **${topArticle.title}**:\n`;
      reply += `> ${topArticle.content.slice(0, 200)}...\n\n`;

      if (secondArticle) {
        reply += `Also recently published: **${secondArticle.title}**.\n\n`;
      }

      if (topArticle.url && topArticle.url !== '#') {
        reply += `🔗 [Read Original Announcement](${topArticle.url}) • [Browse Latest Updates](/latest-updates)`;
      } else {
        reply += `🔗 [Browse Latest Updates](/latest-updates)`;
      }

      return reply;
    }
  }

  // 5. Dev Lab / 3D Sphere Questions
  if (
    cleanQ.includes('dev lab') ||
    cleanQ.includes('dev-lab') ||
    cleanQ.includes('sphere') ||
    cleanQ.includes('motion.dev') ||
    cleanQ.includes('theme') ||
    cleanQ.includes('particles')
  ) {
    return (
      "**Dev Lab** (`/dev-lab`) is WenzdayLab's interactive sandbox featuring a **3D orbital particle sphere** inspired by Motion.dev. You can dynamically adjust particle count (1k to 50k), resize sphere radius (0.8x to 2.5x), and switch between 6 Hallmark themes (Obsidian Amber, Cobalt, etc.). [Open Dev Lab Staging](/dev-lab)"
    );
  }

  // 6. Platform Overview
  if (
    cleanQ.includes('what is wenzdaylab') ||
    cleanQ.includes('about wenzdaylab') ||
    cleanQ.includes('what is this website') ||
    cleanQ.includes('what is this site') ||
    cleanQ.includes('features')
  ) {
    return (
      "**WenzdayLab** (wenzdaylab.in) is an AI intelligence platform that tracks verified updates from 43+ official AI labs, publishes independent model benchmark rankings (LLMs, Image, Video, Audio), curates trending developer discussions, and hosts 3D experiments in Dev Lab."
    );
  }

  // 7. On-Page Search: Direct Extraction from the Live DOM
  const pageLines = pageContext
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 20 && tokens.some((t) => l.toLowerCase().includes(t)));

  if (pageLines.length > 0) {
    const bestLine = pageLines[0].replace(/^[•\-\*]\s*/, '');
    return `According to the current page on WenzdayLab: **${bestLine.slice(0, 260)}${bestLine.length > 260 ? '…' : ''}**`;
  }

  // 8. General Knowledge Chunk Match
  const ranked = chunks
    .map((chunk) => ({ chunk, score: scoreChunk(tokens, chunk) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  if (ranked.length > 0) {
    const top = ranked[0].chunk;
    let answer = `According to WenzdayLab: **${top.title}** (${top.category}) — ${top.content}`;
    if (top.url && top.url !== '#') {
      answer += `\n\n🔗 [Read More](${top.url})`;
    }
    return answer;
  }

  // 9. Clean, Helpful Fallback
  return (
    "I couldn't find an exact match for that on this website right now.\n\n" +
    "Try asking a straightforward question like:\n" +
    "• *Which LLM is ranked #1?*\n" +
    "• *What is the latest update on Gemini?*\n" +
    "• *What is in Dev Lab?*\n" +
    "• *What is on this page?*"
  );
}
