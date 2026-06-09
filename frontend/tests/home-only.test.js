const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const frontendDir = path.resolve(__dirname, '..');
const appConfigPath = path.join(frontendDir, 'app.json');
const homeScriptPath = path.join(frontendDir, 'pages', 'index', 'index.js');
const homeTemplatePath = path.join(frontendDir, 'pages', 'index', 'index.wxml');
const homeConfigPath = path.join(frontendDir, 'pages', 'index', 'index.json');
const shopCardScriptPath = path.join(frontendDir, 'components', 'shop-card', 'shop-card.js');
const shopCardTemplatePath = path.join(frontendDir, 'components', 'shop-card', 'shop-card.wxml');

test('frontend app keeps home as first (default) page plus login', () => {
  const appConfig = JSON.parse(fs.readFileSync(appConfigPath, 'utf8'));

  assert.equal(appConfig.pages[0], 'pages/index/index', 'home page must be the first/default entry');
  assert.ok(appConfig.pages.includes('pages/login/login'), 'login page must be registered');
  assert.equal(appConfig.tabBar, undefined);
});

test('home page restores shop browsing behavior while remaining the only page', () => {
  const homeScript = fs.readFileSync(homeScriptPath, 'utf8');
  const homeTemplate = fs.readFileSync(homeTemplatePath, 'utf8');
  const homeConfig = JSON.parse(fs.readFileSync(homeConfigPath, 'utf8'));

  assert.match(homeScript, /utils\/request/);
  assert.match(homeScript, /loadCategories/);
  assert.match(homeScript, /loadShops/);
  assert.match(homeScript, /onSearch/);
  assert.match(homeTemplate, /placeholder="搜索商家"/);
  assert.match(homeTemplate, /shop-card/);
  assert.equal(homeConfig.enablePullDownRefresh, true);
  assert.equal(homeConfig.usingComponents['shop-card'], '/components/shop-card/shop-card');
});

test('shop card no longer navigates to removed detail pages', () => {
  const shopCardScript = fs.readFileSync(shopCardScriptPath, 'utf8');
  const shopCardTemplate = fs.readFileSync(shopCardTemplatePath, 'utf8');

  assert.doesNotMatch(shopCardScript, /navigateTo/);
  assert.doesNotMatch(shopCardTemplate, /bindtap=/);
});
