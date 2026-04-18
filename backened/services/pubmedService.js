import axios from 'axios';

const PUBMED_BASE_URL = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';

function getTimeout() {
  return Number(process.env.REQUEST_TIMEOUT_MS || 15000);
}

function normalizeWhitespace(value = '') {
  return String(value).replace(/\s+/g, ' ').trim();
}

function stripTags(value = '') {
  return normalizeWhitespace(String(value).replace(/<[^>]*>/g, ' '));
}

function extractFirstMatch(source, pattern) {
  const match = source.match(pattern);
  return match ? stripTags(match[1]) : '';
}

function extractAllMatches(source, pattern) {
  const matches = [];
  for (const match of source.matchAll(pattern)) {
    matches.push(match[1]);
  }
  return matches;
}

function parsePubmedArticle(articleXml = '') {
  const title = extractFirstMatch(articleXml, /<ArticleTitle>([\s\S]*?)<\/ArticleTitle>/i);
  const abstractParts = extractAllMatches(articleXml, /<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/gi);
  const abstract = normalizeWhitespace(abstractParts.join(' '));
  const authors = [...articleXml.matchAll(/<Author>[\s\S]*?<LastName>([\s\S]*?)<\/LastName>[\s\S]*?<ForeName>([\s\S]*?)<\/ForeName>[\s\S]*?<\/Author>/gi)].map((match) => {
    const lastName = stripTags(match[1]);
    const foreName = stripTags(match[2]);
    return normalizeWhitespace(`${foreName} ${lastName}`);
  });
  const yearMatch = articleXml.match(/<PubDate>[\s\S]*?(?:<Year>(\d{4})<\/Year>|<MedlineDate>(\d{4}))/i);
  const year = yearMatch ? Number(yearMatch[1] || yearMatch[2]) : undefined;
  const pmid = extractFirstMatch(articleXml, /<ArticleId IdType="pubmed">([\s\S]*?)<\/ArticleId>/i);

  return {
    title,
    abstract,
    authors: authors.filter(Boolean),
    year,
    source: 'PubMed',
    url: pmid ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/` : 'https://pubmed.ncbi.nlm.nih.gov/',
    type: 'research',
    citedByCount: 0
  };
}

async function searchPubMedIds(query, limit) {
  const response = await axios.get(`${PUBMED_BASE_URL}/esearch.fcgi`, {
    params: {
      db: 'pubmed',
      term: query,
      retmax: limit,
      sort: 'relevance',
      retmode: 'json'
    },
    timeout: getTimeout()
  });

  const idList = response?.data?.esearchresult?.idlist || [];
  return idList.slice(0, limit);
}

async function fetchPubMedArticles(ids = []) {
  if (ids.length === 0) {
    return [];
  }

  const response = await axios.get(`${PUBMED_BASE_URL}/efetch.fcgi`, {
    params: {
      db: 'pubmed',
      id: ids.join(','),
      retmode: 'xml'
    },
    timeout: getTimeout(),
    responseType: 'text'
  });

  const xml = String(response.data || '');
  const articleMatches = [...xml.matchAll(/<PubmedArticle>[\s\S]*?<\/PubmedArticle>/gi)];
  return articleMatches.map((match) => parsePubmedArticle(match[0])).filter((item) => item.title);
}

export async function fetchPubMedPapers(query, limit = 120) {
  try {
    const ids = await searchPubMedIds(query, limit);
    return await fetchPubMedArticles(ids);
  } catch (error) {
    console.error('PubMed fetch failed:', error.message);
    return [];
  }
}
