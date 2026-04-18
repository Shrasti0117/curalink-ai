import axios from 'axios';

const CLINICAL_TRIALS_BASE_URL = 'https://clinicaltrials.gov/api/v2/studies';

function getTimeout() {
  return Number(process.env.REQUEST_TIMEOUT_MS || 15000);
}

function normalizePageSize(limit) {
  const value = Number(limit);
  if (!Number.isFinite(value)) {
    return 40;
  }

  return Math.max(1, Math.min(100, Math.round(value)));
}

function toArray(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function normalizeTrial(study = {}) {
  const protocolSection = study.protocolSection || {};
  const identificationModule = protocolSection.identificationModule || {};
  const statusModule = protocolSection.statusModule || {};
  const conditionsModule = protocolSection.conditionsModule || {};
  const eligibilityModule = protocolSection.eligibilityModule || {};
  const designModule = protocolSection.designModule || {};
  const contactsLocationsModule = protocolSection.contactsLocationsModule || {};

  const title = String(identificationModule.briefTitle || identificationModule.officialTitle || '').trim();
  const status = String(statusModule.overallStatus || '').trim();
  const conditions = toArray(conditionsModule.conditions).join(', ');
  const eligibility = String(eligibilityModule.eligibilityCriteria || '').trim();
  const locations = toArray(contactsLocationsModule.locations)
    .map((location) => {
      const parts = [location.city, location.state, location.country].filter(Boolean);
      return parts.join(', ');
    })
    .filter(Boolean);
  const contacts = toArray(contactsLocationsModule.overallOfficials)
    .map((official) => {
      const parts = [official.name, official.affiliation, official.role].filter(Boolean);
      return parts.join(' | ');
    })
    .filter(Boolean);
  const nctId = String(identificationModule.nctId || '').trim();
  const startDate = statusModule.startDateStruct?.date || statusModule.startDateStr || '';
  const phase = toArray(designModule.phases).join(', ');

  return {
    title,
    abstract: conditions,
    eligibility,
    authors: [],
    year: Number(String(startDate).match(/\b(\d{4})\b/)?.[1] || new Date().getFullYear()),
    source: 'ClinicalTrials.gov',
    url: nctId ? `https://clinicaltrials.gov/study/${nctId}` : 'https://clinicaltrials.gov',
    type: 'trial',
    status,
    location: locations,
    contacts,
    nctId,
    phase,
    citedByCount: 0
  };
}

export async function fetchClinicalTrials(query, limit = 40) {
  const pageSize = normalizePageSize(limit);
  const rawTerms = String(query || '').trim();
  const fallbackTerms = [
    rawTerms,
    rawTerms.split(' ').slice(0, 8).join(' '),
    rawTerms.split(' ').slice(0, 4).join(' ')
  ]
    .map((term) => term.trim())
    .filter(Boolean)
    .filter((term, index, all) => all.indexOf(term) === index);

  try {
    for (const term of fallbackTerms) {
      try {
        const response = await axios.get(CLINICAL_TRIALS_BASE_URL, {
          params: {
            'query.term': term,
            pageSize
          },
          timeout: getTimeout()
        });

        const studies = response.data?.studies || [];
        return studies
          .map(normalizeTrial)
          .filter((item) => item.title)
          .filter((item) => /recruiting|completed|active, not recruiting/i.test(item.status || ''));
      } catch (attemptError) {
        if (attemptError.response?.status !== 400) {
          throw attemptError;
        }
      }
    }

    return [];
  } catch (error) {
    console.error('ClinicalTrials fetch failed:', error.message);
    return [];
  }
}
