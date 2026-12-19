'use strict';

// v14 正式部署副本。遊戲仍會檢查 HTTPS 站點、玩家同意和完整作答。
// 課堂展示可直接用離線檔，或在網址尾端加 ?study_test=1 。
window.PET_SQUAD_CONFIG = Object.freeze({
  submitEnabled: true,
  saveProgress: false,
  allowTeamPages: true,
  productionOrigin: 'https://fatfroghuihui.pythonanywhere.com',
  resultsPath: '/api/results'
});
