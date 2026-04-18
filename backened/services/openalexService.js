import axios from 'axios';

const OPENALEX_BASE_URL = 'https://api.openalex.org';

function getTimeout() {
  return Number(process.env.REQUEST_TIMEOUT_MS || 15000);
}

function invertAbstract(invertedIndex = {}) {
  const words = [];
  const sortedEntries = Object.entries(invertedIndex).sort((left, right) => left[1][0] - right[1][0]);

  for (const [word, positions] of sortedEntries) {
    for (const position of positions) {
      words[position] = word;
    }
  }

  return words.filter(Boolean).join(' ');
}

function buildAuthors(authorships = []) {
  return authorships
    .map((authorship) => authorship?.author?.display_name)
    .filter(Boolean);
}

function buildUrl(work = {}) {
  return work?.primary_location?.landing_page_url || work?.doi || work?.id || 'https://openalex.org';
}

function normalizeWork(work = {}) {
  return {
    title: work.display_name || '',
    abstract: invertAbstract(work.abstract_inverted_index || {}),
    authors: buildAuthors(work.authorships || []),
    year: work.publication_year,
    source: 'OpenAlex',
    url: buildUrl(work),
    type: 'research',
    citedByCount: work.cited_by_count || 0
  };
}

async function fetchOpenAlexPage(query, page, perPage) {
  const response = await axios.get(`${OPENALEX_BASE_URL}/works`, {
    params: {
      search: query,
      sort: 'cited_by_count:desc',
      page,
      per_page: perPage
    },
    timeout: getTimeout()
  });

  return response.data?.results || [];
}

export async function fetchOpenAlexWorks(query, limit = 120) {
  try {
    const perPage = Math.min(50, limit);
    const pageCount = Math.max(1, Math.ceil(limit / perPage));
    const pagePromises = Array.from({ length: pageCount }, (_, index) => fetchOpenAlexPage(query, index + 1, perPage));
    const pages = await Promise.all(pagePromises);

    return pages
      .flat()
      .map(normalizeWork)
      .filter((item) => item.title)
      .slice(0, limit);
  } catch (error) {
    console.error('OpenAlex fetch failed:', error.message);
    return [];
  }
}
