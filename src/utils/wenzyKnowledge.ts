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
  chunks: KnowledgeChunk[],
  _currentPath = '/'
): string {
  const cleanQ = query.trim().toLowerCase();
  const tokens = tokenize(query);

  if (!cleanQ || tokens.length === 0) {
    return "Hi! I'm **Wenzy**, your built-in On-Page Reader. Ask me anything about AI model rankings, latest announcements, Dev Lab, or the page you're viewing!";
  }

  // 1. Natural Greetings & Identity
  if (
    cleanQ === 'hi' ||
    cleanQ === 'hello' ||
    cleanQ === 'hey' ||
    cleanQ.startsWith('who are you') ||
    cleanQ.startsWith('what are you') ||
    cleanQ.includes('what is wenzy')
  ) {
    return (
      "Hi! I'm **Wenzy**, your on-page AI companion for **WenzdayLab** (wenzdaylab.in).\n\n" +
      "• **Option A: Smart On-Page Reader**: I run 100% inside your browser using site data.\n" +
      "• **Zero API Key Needed**: No configuration, tokens, or external API keys required.\n" +
      "• **$0 Cost**: Free and instant for all visitors.\n\n" +
      "You can ask me about:\n" +
      "- **Model Rankings**: Which LLM is #1 or top coding models ([View Rankings](/model-rankings))\n" +
      "- **Latest News**: What's new from DeepMind, Anthropic, or OpenAI ([View Updates](/latest-updates))\n" +
      "- **Trending**: Top developer tweets & topics ([View Trending](/trending))\n" +
      "- **Dev Lab**: 3D Motion Sphere controls & themes ([Open Dev Lab](/dev-lab))"
    );
  }

  // 2. Rankings & Benchmark Queries
  if (
    cleanQ.includes('rank') ||
    cleanQ.includes('#1') ||
    cleanQ.includes('number 1') ||
    cleanQ.includes('top model') ||
    cleanQ.includes('top llm') ||
    cleanQ.includes('best llm') ||
    cleanQ.includes('best model') ||
    cleanQ.includes('quality index') ||
    cleanQ.includes('leaderboard') ||
    cleanQ.includes('benchmark')
  ) {
    const llmConfig = MODEL_RANKINGS_DATA.llm;
    const qualitySub = llmConfig?.subcategories?.quality;
    const topItems = qualitySub?.items?.slice(0, 3) || [];

    let rankReply = "🏆 **Top Ranked Frontier LLMs on WenzdayLab** (Quality Index):\n\n";
    topItems.forEach((item) => {
      rankReply += `• **#${item.rank} ${item.model}** (${item.creator})\n`;
      rankReply += `  - **${item.primaryMetric.label}**: ${item.primaryMetric.value}`;
      if (item.costMetric) rankReply += ` | **Cost**: ${item.costMetric.value}`;
      if (item.speedMetric) rankReply += ` | **Speed**: ${item.speedMetric.value}`;
      rankReply += '\n';
    });

    rankReply += "\nExplore all modality benchmarks (LLM, Image, Video, Speech) on the [Model Rankings Page](/model-rankings).";
    return rankReply;
  }

  // 3. Dev Lab & 3D Interactive Sphere
  if (
    cleanQ.includes('dev lab') ||
    cleanQ.includes('dev-lab') ||
    cleanQ.includes('sphere') ||
    cleanQ.includes('particle') ||
    cleanQ.includes('motion.dev') ||
    cleanQ.includes('theme') ||
    cleanQ.includes('radius')
  ) {
    return (
      "🧪 **WenzdayLab Dev Lab (/dev-lab)** is our interactive staging sandbox:\n\n" +
      "• **Massive 3D Motion Sphere**: Built with Three.js with dynamic orbital particle physics.\n" +
      "• **Live Particle Count**: Adjust particle density in real-time from 1,000 up to 50,000 points.\n" +
      "• **Live Sphere Radius Slider**: Scale the sphere seamlessly from 0.8x to 2.5x to inspect depth.\n" +
      "• **Hallmark Themes**: Switch between Obsidian Amber, Cobalt, Console, Midnight, Vantage, and Gold Lab.\n\n" +
      "Jump straight to the sandbox: [Open Dev Lab Staging](/dev-lab)"
    );
  }

  // 4. Latest Updates & News Queries
  if (
    cleanQ.includes('latest update') ||
    cleanQ.includes('latest news') ||
    cleanQ.includes('recent') ||
    cleanQ.includes('what is new') ||
    cleanQ.includes("what's new") ||
    cleanQ.includes('announcement') ||
    cleanQ.includes('gemini') ||
    cleanQ.includes('deepmind') ||
    cleanQ.includes('anthropic') ||
    cleanQ.includes('openai')
  ) {
    const updateChunks = chunks.filter(
      (c) => c.category.includes('Latest Update') || c.category.includes('Article')
    );

    // If a specific lab was queried, filter for it
    let matching = updateChunks;
    if (cleanQ.includes('gemini') || cleanQ.includes('deepmind')) {
      matching = updateChunks.filter(
        (c) =>
          c.title.toLowerCase().includes('gemini') ||
          c.title.toLowerCase().includes('deepmind') ||
          c.content.toLowerCase().includes('deepmind')
      );
    } else if (cleanQ.includes('anthropic') || cleanQ.includes('claude')) {
      matching = updateChunks.filter(
        (c) =>
          c.title.toLowerCase().includes('anthropic') ||
          c.title.toLowerCase().includes('claude') ||
          c.content.toLowerCase().includes('anthropic')
      );
    } else if (cleanQ.includes('openai') || cleanQ.includes('gpt')) {
      matching = updateChunks.filter(
        (c) =>
          c.title.toLowerCase().includes('openai') ||
          c.title.toLowerCase().includes('gpt') ||
          c.content.toLowerCase().includes('openai')
      );
    }

    const picked = (matching.length > 0 ? matching : updateChunks).slice(0, 3);

    let newsReply = "📰 **Latest Official AI Updates on WenzdayLab**:\n\n";
    picked.forEach((u) => {
      newsReply += `• **${u.title}**\n  ${u.content.slice(0, 180)}...\n`;
      if (u.url) newsReply += `  🔗 [Read Announcement](${u.url})\n`;
    });

    newsReply += "\nCheck out all 43+ tracked official sources on [Latest Updates](/latest-updates).";
    return newsReply;
  }

  // 5. Trending Topics & Tweets
  if (
    cleanQ.includes('trending') ||
    cleanQ.includes('tweet') ||
    cleanQ.includes('twitter') ||
    cleanQ.includes('x.com') ||
    cleanQ.includes('social')
  ) {
    return (
      "🔥 **Trending on WenzdayLab (/trending)**:\n\n" +
      `• **Curated Topics**: ${TRENDING_TOPICS.slice(0, 6).join(', ')}\n` +
      "• **Live Social Feed**: Curated high-signal engineering and model release tweets from top AI researchers.\n" +
      "• **Direct Mobile Submission**: You can post tweets with tags directly from Telegram.\n\n" +
      "View live trending tweets: [Open Trending](/trending)"
    );
  }

  // 6. Model Hubs Queries
  if (cleanQ.includes('model hub') || cleanQ.includes('frontier model') || cleanQ.includes('models-hub')) {
    return (
      "🤖 **Frontier Model Hubs (/models-hub)**:\n\n" +
      "• Tracks verified weights, architecture specs, parameter counts, and community downloads.\n" +
      "• Covers leading models from DeepSeek, Qwen, Mistral, Moonshot Kimi, Laguna, and Meta Llama.\n\n" +
      "Explore models and specs: [Open Model Hubs](/models-hub)"
    );
  }

  // 7. Context Matching across Current Page & Knowledge Chunks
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
    return (
      "I couldn't find an exact match for that on this page.\n\n" +
      "Try asking about:\n" +
      "• **Top LLM Rankings** (e.g. *Which LLM is #1?*)\n" +
      "• **Latest Announcements** (e.g. *Latest Gemini 4 or OpenAI updates*)\n" +
      "• **Dev Lab Sandbox** (e.g. *What can I do in Dev Lab?*)\n" +
      "• **Trending Topics** (e.g. *What AI topics are trending?*)"
    );
  }

  const parts: string[] = ['Here is what I found on **WenzdayLab**:'];
  if (ranked.length > 0) {
    for (const { chunk } of ranked) {
      parts.push(`• **${chunk.title}** (${chunk.category}):\n  ${chunk.content}`);
      if (chunk.url) {
        parts.push(`  🔗 [Link](${chunk.url})`);
      }
    }
  }

  if (pageLines.length > 0) {
    parts.push('\n**From the current view**:');
    for (const line of pageLines) {
      parts.push(`• ${line.slice(0, 200)}${line.length > 200 ? '…' : ''}`);
    }
  }

  return parts.join('\n');
}
