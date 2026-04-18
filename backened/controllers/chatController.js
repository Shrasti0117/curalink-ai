import Chat from '../models/Chat.js';
import { fetchClinicalTrials } from '../services/clinicalTrialService.js';
import { fetchOpenAlexWorks } from '../services/openalexService.js';
import { fetchPubMedPapers } from '../services/pubmedService.js';
import { rankResearchItems, rankTrialItems } from '../services/rankingService.js';
import { parseQueryUnderstanding, reasonWithEvidence } from '../services/llmService.js';
import { buildQueryContext } from '../utils/queryExpansion.js';
import { deduplicateByTitle } from '../utils/deduplication.js';

const ALLOWED_INTENTS = new Set([
  'general_research',
  'treatment',
  'clinical_trial',
  'symptoms',
  'diagnosis',
  'prognosis',
  'prevention',
  'mechanism'
]);

const REQUEST_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000);
const MAX_REQUESTS_PER_WINDOW = Number(process.env.RATE_LIMIT_MAX_REQUESTS || 20);
const requestBuckets = new Map();

function getConfigValue(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function normalizeUserId(value = '') {
  return String(value || '').trim();
}

function sanitizeClinicalTrialsQuery(query = '') {
  return String(query)
    .replace(/\s+/g, ' ')
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .trim()
    .slice(0, 160);
}

function parseAssistantMessage(content = '') {
  try {
    return JSON.parse(content);
  } catch {
    return content;
  }
}

function getRequestIdentity(req, userId) {
  return `${req.ip || 'unknown-ip'}:${userId || 'anonymous'}`;
}

function enforceRateLimit(req, userId) {
  const key = getRequestIdentity(req, userId);
  const now = Date.now();
  const bucket = requestBuckets.get(key) || { count: 0, resetAt: now + REQUEST_WINDOW_MS };

  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + REQUEST_WINDOW_MS;
  }

  bucket.count += 1;
  requestBuckets.set(key, bucket);

  if (bucket.count > MAX_REQUESTS_PER_WINDOW) {
    const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    return {
      allowed: false,
      retryAfterSeconds
    };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0
  };
}

function validateChatRequestPayload(req) {
  const errors = [];
  const message = String(req.body?.message || '').trim();
  const context = req.body?.context && typeof req.body.context === 'object' ? req.body.context : {};
  const userId = normalizeUserId(context.userId || req.body?.userId || req.headers['x-user-id'] || 'anonymous');
  const detectedDisease = String(context.detectedDisease || '').trim();
  const intent = String(context.intent || '').trim() || 'general_research';

  if (!message) {
    errors.push('message is required');
  } else if (message.length > 4000) {
    errors.push('message must be 4000 characters or fewer');
  }

  if (userId.length > 128) {
    errors.push('userId must be 128 characters or fewer');
  }

  if (detectedDisease.length > 128) {
    errors.push('detectedDisease must be 128 characters or fewer');
  }

  if (intent && !ALLOWED_INTENTS.has(intent)) {
    errors.push(`intent must be one of: ${Array.from(ALLOWED_INTENTS).join(', ')}`);
  }

  return {
    ok: errors.length === 0,
    errors,
    message,
    context: {
      ...context,
      userId,
      detectedDisease,
      intent
    },
    userId
  };
}

function normalizeResearchRecord(item) {
  return {
    title: String(item.title || '').trim(),
    abstract: String(item.abstract || '').trim(),
    authors: Array.isArray(item.authors) ? item.authors : [],
    year: Number(item.year) || undefined,
    source: String(item.source || '').trim(),
    url: String(item.url || '').trim(),
    type: item.type === 'trial' ? 'trial' : 'research',
    citedByCount: Number(item.citedByCount || 0)
  };
}

function normalizeTrialRecord(item) {
  return {
    title: String(item.title || '').trim(),
    abstract: String(item.abstract || '').trim(),
    authors: Array.isArray(item.authors) ? item.authors : [],
    year: Number(item.year) || undefined,
    source: String(item.source || '').trim(),
    url: String(item.url || '').trim(),
    type: 'trial',
    status: String(item.status || '').trim(),
    eligibility: String(item.eligibility || '').trim(),
    location: String(item.location || '').trim(),
    contacts: Array.isArray(item.contacts) ? item.contacts : [],
    nctId: String(item.nctId || '').trim(),
    phase: String(item.phase || '').trim(),
    citedByCount: Number(item.citedByCount || 0)
  };
}

function buildTrialSummary(trials = []) {
  return trials.slice(0, 10).map((trial) => ({
    title: trial.title,
    status: trial.status,
    eligibility: trial.eligibility,
    location: trial.location,
    contacts: trial.contacts,
    url: trial.url,
    phase: trial.phase,
    source: trial.source
  }));
}

function buildResearchSummary(research = []) {
  return research.slice(0, 10).map((paper) => ({
    title: paper.title,
    abstract: paper.abstract,
    authors: paper.authors,
    year: paper.year,
    source: paper.source,
    url: paper.url,
    score: paper.score,
    citedByCount: paper.citedByCount
  }));
}

function deriveFollowUps(disease = '', intent = '', trials = []) {
  const trialFocused = trials.length > 0 && trials.some((trial) => /recruiting/i.test(trial.status || ''));
  const baseQuestions = [
    'What are the side effects?',
    'What is the success rate?',
    'What is the cost of treatment?'
  ];

  if (trialFocused) {
    return [
      `Which recruiting trials for ${disease || 'this condition'} are the most relevant?`,
      `What are the eligibility criteria for ${disease || 'this condition'} studies?`,
      'What is the expected enrollment timeline?'
    ];
  }

  if (intent === 'diagnosis') {
    return ['Which biomarkers are most reliable?', 'What diagnostic tests are recommended?', 'How accurate are current screening methods?'];
  }

  return baseQuestions;
}

async function loadConversation(userId) {
  try {
    const chat = await Chat.findOne({ userId });
    return chat || new Chat({ userId, messages: [] });
  } catch (error) {
    console.error('Conversation load failed, continuing statelessly:', error.message);
    return {
      userId,
      detectedDisease: '',
      intent: 'general_research',
      messages: [],
      __stateless: true
    };
  }
}

async function persistConversation(chat, userMessage, assistantMessage, detectedDisease, intent, sources = []) {
  if (chat.__stateless) {
    return;
  }

  chat.detectedDisease = detectedDisease || chat.detectedDisease || '';
  chat.intent = intent || chat.intent || '';

  chat.messages.push(
    {
      role: 'user',
      content: userMessage,
      detectedDisease,
      intent,
      sources
    },
    {
      role: 'assistant',
      content: JSON.stringify(assistantMessage),
      detectedDisease,
      intent,
      sources
    }
  );

  await chat.save();
}

function serializeChat(chat) {
  return {
    userId: chat.userId,
    detectedDisease: chat.detectedDisease || '',
    intent: chat.intent || '',
    messages: (chat.messages || []).map((message) => ({
      role: message.role,
      content: message.role === 'assistant' ? parseAssistantMessage(message.content) : message.content,
      detectedDisease: message.detectedDisease || '',
      intent: message.intent || '',
      sources: message.sources || [],
      createdAt: message.createdAt,
      updatedAt: message.updatedAt
    })),
    createdAt: chat.createdAt,
    updatedAt: chat.updatedAt
  };
}

export async function handleChatRequest(req, res) {
  const requestStart = Date.now();
  const timing = {};

  try {
    const validation = validateChatRequestPayload(req);

    if (!validation.ok) {
      return res.status(400).json({
        error: 'Invalid chat request',
        details: validation.errors
      });
    }

    const { message, context, userId } = validation;
    const rateLimit = enforceRateLimit(req, userId);

    if (!rateLimit.allowed) {
      return res.status(429).json({
        error: 'Too many requests',
        retryAfterSeconds: rateLimit.retryAfterSeconds
      });
    }

    const chat = await loadConversation(userId);
    const mergedContext = {
      detectedDisease: context.detectedDisease || chat.detectedDisease || '',
      intent: context.intent || chat.intent || 'general_research'
    };

    const ruleBasedContext = buildQueryContext(message, mergedContext);
    const llmContext = await parseQueryUnderstanding(message, ruleBasedContext);

    const disease = llmContext.disease || ruleBasedContext.disease || mergedContext.detectedDisease || '';
    const intent = llmContext.intent || ruleBasedContext.intent || mergedContext.intent || 'general_research';
    const expandedQuery = ruleBasedContext.expandedQuery;
    const searchQuery = sanitizeClinicalTrialsQuery([disease, intent, expandedQuery].filter(Boolean).join(' '));
    timing.contextMs = Date.now() - requestStart;

    const maxPubMedResults = getConfigValue('MAX_PUBMED_RESULTS', 20);
    const maxOpenAlexResults = getConfigValue('MAX_OPENALEX_RESULTS', 20);
    const maxTrialResults = getConfigValue('MAX_TRIAL_RESULTS', 10);
    const maxResearchResults = getConfigValue('MAX_RESEARCH_RESULTS', 6);

    const fetchStart = Date.now();
    const [pubmedResults, openAlexResults, trialResults] = await Promise.all([
      fetchPubMedPapers(searchQuery, maxPubMedResults).catch((error) => {
        console.error('PubMed service error:', error.message);
        return [];
      }),
      fetchOpenAlexWorks(searchQuery, maxOpenAlexResults).catch((error) => {
        console.error('OpenAlex service error:', error.message);
        return [];
      }),
      fetchClinicalTrials(searchQuery, maxTrialResults).catch((error) => {
        console.error('ClinicalTrials service error:', error.message);
        return [];
      })
    ]);
    timing.fetchMs = Date.now() - fetchStart;

    const rankStart = Date.now();
    const researchPool = deduplicateByTitle(
      [...pubmedResults, ...openAlexResults].map(normalizeResearchRecord)
    );
    const trialPool = deduplicateByTitle(trialResults.map(normalizeTrialRecord));

    const rankedResearch = rankResearchItems(researchPool, searchQuery).slice(0, maxResearchResults);
    const rankedTrials = rankTrialItems(trialPool, searchQuery).slice(0, 10);
    timing.rankMs = Date.now() - rankStart;

    const llmStart = Date.now();
    const llmResponse = await reasonWithEvidence({
      query: message,
      disease,
      intent,
      research: rankedResearch,
      trials: rankedTrials
    });
    timing.llmMs = Date.now() - llmStart;

    const responsePayload = {
      detectedDisease: disease,
      intent,
      overview: llmResponse.overview,
      confidenceScore: llmResponse.confidenceScore,
      evidence: {
        studies: rankedResearch.length,
        trials: rankedTrials.length
      },
      keyFindings: llmResponse.keyFindings,
      promisingTreatments: llmResponse.aiInsights.promisingTreatments,
      risks: llmResponse.aiInsights.risks,
      trends: llmResponse.aiInsights.trends,
      research: buildResearchSummary(rankedResearch),
      trials: buildTrialSummary(rankedTrials),
      followUps: deriveFollowUps(disease, intent, rankedTrials)
    };

    const sourceList = Array.from(
      new Set([
        ...rankedResearch.map((item) => item.source),
        ...rankedTrials.map((item) => item.source)
      ].filter(Boolean))
    );

    const persistStart = Date.now();
    await persistConversation(chat, message, responsePayload, disease, intent, sourceList);
    timing.persistMs = Date.now() - persistStart;

    console.log('chat request completed', {
      userId,
      disease,
      intent,
      researchCount: rankedResearch.length,
      trialCount: rankedTrials.length,
      timing,
      durationMs: Date.now() - requestStart
    });

    return res.json(responsePayload);
  } catch (error) {
    console.error('chat request failed:', error);
    return res.status(500).json({
      error: 'Failed to process research request',
      message: error.message
    });
  }
}

export async function getChatHistory(req, res) {
  try {
    const userId = normalizeUserId(req.params.userId);

    if (!userId) {
      return res.status(400).json({
        error: 'userId is required'
      });
    }

    const rateLimit = enforceRateLimit(req, userId);
    if (!rateLimit.allowed) {
      return res.status(429).json({
        error: 'Too many requests',
        retryAfterSeconds: rateLimit.retryAfterSeconds
      });
    }

    const chat = await Chat.findOne({ userId });

    if (!chat) {
      return res.json({
        userId,
        detectedDisease: '',
        intent: '',
        messages: []
      });
    }

    return res.json(serializeChat(chat));
  } catch (error) {
    console.error('chat history request failed:', error);
    return res.status(500).json({
      error: 'Failed to load chat history',
      message: error.message
    });
  }
}

export async function deleteChatHistory(req, res) {
  try {
    const userId = normalizeUserId(req.params.userId);

    if (!userId) {
      return res.status(400).json({
        error: 'userId is required'
      });
    }

    const rateLimit = enforceRateLimit(req, userId);
    if (!rateLimit.allowed) {
      return res.status(429).json({
        error: 'Too many requests',
        retryAfterSeconds: rateLimit.retryAfterSeconds
      });
    }

    const result = await Chat.deleteOne({ userId });

    return res.json({
      success: true,
      deleted: result.deletedCount > 0
    });
  } catch (error) {
    console.error('delete chat history request failed:', error);
    return res.status(500).json({
      error: 'Failed to delete chat history',
      message: error.message
    });
  }
}
