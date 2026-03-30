const fs = require('fs');
const path = require('path');

const DEFAULT_DISCOVERY_PATHS = ['/'];

function loadEnvFile(envPath = path.resolve(process.cwd(), '.env')) {
  if (!fs.existsSync(envPath)) {
    return;
  }

  const contents = fs.readFileSync(envPath, 'utf8');

  for (const line of contents.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const match = trimmed.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;

    if (process.env[key]) {
      continue;
    }

    let value = rawValue.trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
}

function requireEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
  return dirPath;
}

function sanitizeFilePart(value) {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

  return cleaned || 'run';
}

function timestampForPath() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

function parseBoolean(value, fallback) {
  if (value == null || value === '') {
    return fallback;
  }

  return !['0', 'false', 'no', 'off'].includes(String(value).toLowerCase());
}

function parseList(value, fallback = []) {
  if (!value) {
    return fallback;
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function resolveRunBaseDir() {
  const configured = process.env.REPORTS_DIR;
  if (configured) {
    return ensureDir(path.resolve(process.cwd(), configured));
  }

  return ensureDir(path.resolve(process.cwd(), 'reports', 'runs'));
}

function createRunDir(label) {
  const runDir = path.join(resolveRunBaseDir(), `${timestampForPath()}-${sanitizeFilePart(label)}`);
  return ensureDir(runDir);
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function resolveConfig() {
  loadEnvFile();

  return {
    appBaseUrl: requireEnv('APP_BASE_URL'),
    appLoginUrl: process.env.APP_LOGIN_URL || process.env.APP_BASE_URL,
    appLoginEmail: requireEnv('APP_LOGIN_EMAIL'),
    appLoginPassword: requireEnv('APP_LOGIN_PASSWORD'),
    appTenant: process.env.APP_TENANT || '',
    discoveryPaths: parseList(process.env.APP_DISCOVERY_PATHS, DEFAULT_DISCOVERY_PATHS),
    browser: {
      headless: parseBoolean(process.env.PW_HEADLESS, true),
      slowMo: parseInteger(process.env.PW_SLOW_MO, 0),
    },
  };
}

module.exports = {
  createRunDir,
  ensureDir,
  resolveConfig,
  sanitizeFilePart,
  timestampForPath,
  writeJson,
};
