import { scoreResearchItem, scoreTrialItem } from '../utils/scoring.js';

export function rankResearchItems(items = [], query = '') {
  return items
    .map((item) => scoreResearchItem(item, query))
    .sort((left, right) => right.score - left.score);
}

export function rankTrialItems(items = [], query = '') {
  return items
    .map((item) => scoreTrialItem(item, query))
    .sort((left, right) => {
      const recruitingPriority = (trial) => /recruiting/i.test(trial.status || '') ? 1 : 0;
      const scoreDiff = recruitingPriority(right) - recruitingPriority(left);
      if (scoreDiff !== 0) {
        return scoreDiff;
      }

      return right.score - left.score;
    });
}
