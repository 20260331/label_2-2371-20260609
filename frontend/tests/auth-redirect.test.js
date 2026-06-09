const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const frontendDir = path.resolve(__dirname, '..');
const requestPath = path.join(frontendDir, 'utils', 'request.js');
const authPath = path.join(frontendDir, 'utils', 'auth.js');
const appJsonPath = path.join(frontendDir, 'app.json');
const appJsPath = path.join(frontendDir, 'app.js');
const loginJsPath = path.join(frontendDir, 'pages', 'login', 'login.js');
const loginWxmlPath = path.join(frontendDir, 'pages', 'login', 'login.wxml');
const loginJsonPath = path.join(frontendDir, 'pages', 'login', 'login.json');

test('login page is registered in app.json', () => {
  const appConfig = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
  assert.ok(appConfig.pages.includes('pages/login/login'), 'login page must be registered');
});

test('login page files exist and are complete', () => {
  assert.ok(fs.existsSync(loginJsPath), 'login.js must exist');
  assert.ok(fs.existsSync(loginWxmlPath), 'login.wxml must exist');
  assert.ok(fs.existsSync(loginJsonPath), 'login.json must exist');
  
  const loginJs = fs.readFileSync(loginJsPath, 'utf8');
  assert.match(loginJs, /api\/auth\/login/, 'login page calls login API');
  assert.match(loginJs, /api\/auth\/register/, 'login page supports register');
  assert.match(loginJs, /auth\.setLogin/, 'login page stores token on success');
  assert.match(loginJs, /wx\.reLaunch\([\s\S]*?pages\/index\/index/, 'login redirects to home after login');
});

test('request.js handles HTTP 401 status code and business code 401', () => {
  const requestCode = fs.readFileSync(requestPath, 'utf8');
  
  assert.match(requestCode, /res\.statusCode === 401/, 'must check HTTP 401 status code');
  assert.match(requestCode, /res\.data.*\.code === 401/, 'must also check business code 401');
});

test('request.js clears token AND redirects to login on 401 (unauthorized)', () => {
  const requestCode = fs.readFileSync(requestPath, 'utf8');
  
  assert.match(requestCode, /handleUnauthorized/, 'should have centralized unauthorized handler');
  assert.match(requestCode, /wx\.removeStorageSync\('token'\)/, 'must clear token from storage');
  assert.match(requestCode, /wx\.removeStorageSync\('userInfo'\)/, 'must clear userInfo from storage');
  assert.match(requestCode, /app\.globalData\.token = ''/, 'must clear global token');
  assert.match(requestCode, /app\.globalData\.userInfo = null/, 'must clear global userInfo');
  assert.match(requestCode, /wx\.reLaunch\([\s\S]*?pages\/login\/login/, 'must use wx.reLaunch to login page');
  assert.doesNotMatch(requestCode, /wx\.navigateTo\([\s\S]*?login/, 'must NOT use navigateTo for login redirect');
});

test('request.js prevents duplicate redirects on concurrent 401 responses', () => {
  const requestCode = fs.readFileSync(requestPath, 'utf8');
  
  assert.match(requestCode, /let isRedirecting/, 'should have isRedirecting guard flag');
  assert.match(requestCode, /if \(isRedirecting\) return/, 'should return early if already redirecting');
});

test('auth.js checkLogin uses reLaunch', () => {
  const authCode = fs.readFileSync(authPath, 'utf8');
  
  assert.match(authCode, /wx\.reLaunch\([\s\S]*?pages\/login\/login/, 'checkLogin should use reLaunch');
  assert.doesNotMatch(authCode, /wx\.navigateTo\([\s\S]*?login/, 'checkLogin should NOT use navigateTo');
});

test('startup scenario 1: with valid token, user lands directly on home page', () => {
  const appConfig = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
  const appCode = fs.readFileSync(appJsPath, 'utf8');

  assert.equal(appConfig.pages[0], 'pages/index/index', 'home page must be first/default page so valid token users land here directly');

  const tokenBlock = appCode.match(/if \(token\) \{([^}]+)\}/);
  assert.ok(tokenBlock, 'should have if (token) block');
  assert.match(tokenBlock[1], /this\.globalData\.token = token/, 'when token exists, it restores global token');
  assert.match(tokenBlock[1], /this\.globalData\.userInfo = userInfo/, 'when token exists, it restores global userInfo');
  assert.doesNotMatch(tokenBlock[1], /reLaunch|navigateTo|redirectTo/, 'when token exists, must NOT trigger any navigation - user stays on home page');
});

test('startup scenario 2: without token, app reLaunches to login page', () => {
  const appCode = fs.readFileSync(appJsPath, 'utf8');
  
  assert.match(appCode, /wx\.getStorageSync\('token'\)/, 'should read token from storage on launch');
  const elseBlock = appCode.match(/else \{([^}]+)\}/);
  assert.ok(elseBlock, 'should have else block for no-token case');
  assert.match(elseBlock[1], /wx\.reLaunch/, 'when no token found, must use reLaunch');
  assert.match(elseBlock[1], /pages\/login\/login/, 'must redirect to login page');
});
