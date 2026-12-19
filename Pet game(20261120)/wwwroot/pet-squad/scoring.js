'use strict';

// 題號與出題順序沿用迷宮版。5 個問卷區域和 7 波射擊進度分開記錄。
const stations = [[0,5],[5,10],[10,15],[15,20],[20,25],[25,29],[29,34]]
  .map(([start,end]) => questions.slice(start,end));
const PREPARATIONS = ['錢','時間','住處','家人同意'];
const NO_PREP = '都不用特別準備';
const EXPERIENCE = ['目前有飼養寵物','曾飼養、目前沒有','從未飼養、未來有意願','從未飼養、暫時沒有意願'];
function applies(item, exp) {
  if (item.owners === 'current') return exp === EXPERIENCE[0];
  if (item.owners === 'ever') return exp === EXPERIENCE[0] || exp === EXPERIENCE[1];
  return true;
}
function prepIndex(picks) {
  if (!Array.isArray(picks) || picks.some(x => !PREPARATIONS.includes(x)) ||
      new Set(picks).size !== picks.length) return -1;
  return picks.length === 4 ? 0 : picks.length >= 2 ? 1 : 2;
}
function tier(ready) {
  return ready >= 80 ? '優等訓練家' : ready >= 60 ? '合格訓練家' : ready >= 40 ? '再加油' : '需要幫手';
}
function assess(answers) {
  let sum = 0, n = 0;
  const dims = {};
  for (const item of questions) {
    const letter = answers[item.code];
    if (!letter || letter === 'N') continue;
    const value = item.scores['ABCD'.indexOf(letter)];
    if (value == null) continue;
    sum += value;
    n++;
    if (item.label !== '轉養意向') dims[item.label] = (dims[item.label] || 0) + value;
  }
  const readiness = n ? Math.round((1 - sum / n / 2) * 100) : 100;
  const areas = Object.entries(dims).filter(([,v]) => v > 0).sort((a,b) => b[1]-a[1]);
  return {readiness, exit:tier(readiness), areas, n};
}
function summarize(records, exp, partial=false) {
  const byCode = new Map(records.map(row => [row.code,row]));
  if (byCode.size !== records.length) return null;
  const answers = {}, times = {};
  let x10c = null, count = 0, zone = 1;
  for (const item of questions) {
    const row = byCode.get(item.code);
    if (!applies(item, exp)) {
      if (row) return null;
      if (!partial) answers[item.code] = 'N';
      continue;
    }
    if (!row) {
      if (!partial) return null;
      continue;
    }
    if (!Number.isInteger(row.index) || !item.opts[row.index] ||
        !Number.isSafeInteger(row.ms) || row.ms < 0) return null;
    if (item.multi) {
      if (prepIndex(row.picks) !== row.index) return null;
      x10c = [...row.picks];
    }
    answers[item.code] = 'ABCD'[row.index];
    times[item.code] = row.ms;
    count++;
    zone = Math.max(zone,item.room);
  }
  if (count !== records.length || count === 0) return null;
  return {answers, times, x10c, zone, count, score:partial ? null : assess(answers)};
}
