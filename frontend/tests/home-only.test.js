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
const requestUtilPath = path.join(frontendDir, 'utils', 'request.js');
const authUtilPath = path.join(frontendDir, 'utils', 'auth.js');
const loginScriptPath = path.join(frontendDir, 'pages', 'login', 'login.js');
const loginTemplatePath = path.join(frontendDir, 'pages', 'login', 'login.wxml');

test('frontend app keeps home as first page and has login page without tabBar', () => {
  const appConfig = JSON.parse(fs.readFileSync(appConfigPath, 'utf8'));

  assert.equal(appConfig.pages[0], 'pages/index/index');
  assert.ok(appConfig.pages.includes('pages/login/login'));
  assert.equal(appConfig.tabBar, undefined);
});

test('home page keeps shop browsing behavior', () => {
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

test('shop card does not navigate to detail pages', () => {
  const shopCardScript = fs.readFileSync(shopCardScriptPath, 'utf8');
  const shopCardTemplate = fs.readFileSync(shopCardTemplatePath, 'utf8');

  assert.doesNotMatch(shopCardScript, /navigateTo/);
  assert.doesNotMatch(shopCardTemplate, /bindtap=/);
});

test('request utility has 401 unauthorized handling', () => {
  const requestScript = fs.readFileSync(requestUtilPath, 'utf8');

  assert.match(requestScript, /statusCode === 401/);
  assert.match(requestScript, /handleUnauthorized/);
  assert.match(requestScript, /pages\/login\/login/);
  assert.match(requestScript, /clearLoginState/);
});

test('auth utility provides login state management functions', () => {
  const authScript = fs.readFileSync(authUtilPath, 'utf8');

  assert.match(authScript, /isLoggedIn/);
  assert.match(authScript, /setLogin/);
  assert.match(authScript, /logout/);
  assert.match(authScript, /clearLoginState/);
});

test('login page exists with login functionality', () => {
  const loginScript = fs.readFileSync(loginScriptPath, 'utf8');
  const loginTemplate = fs.readFileSync(loginTemplatePath, 'utf8');

  assert.match(loginScript, /onLogin/);
  assert.match(loginScript, /auth\.setLogin/);
  assert.match(loginScript, /wx\.reLaunch.*pages\/index\/index/);
  assert.match(loginTemplate, /请输入用户名/);
  assert.match(loginTemplate, /请输入密码/);
});
