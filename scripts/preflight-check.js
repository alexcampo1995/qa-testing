const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const TEXT_FILE_EXTENSIONS = new Set([
  '.example',
  '.js',
  '.json',
  '.md',
  '.txt',
  '.yaml',
  '.yml',
  '',
]);

const ignoredDirs = new Set([
  '.git',
  '.playwright',
  '.playwright-cli',
  'node_modules',
]);

const structuralChecks = [
  {
    path: '.env',
    message: 'Local .env file present',
  },
  {
    path: '.claude/ralph-loop.local.md',
    message: 'Local Claude loop state present',
  },
  {
    path: '.claude/settings.local.json',
    message: 'Local Claude settings present',
  },
  {
    path: '.playwright',
    message: 'Playwright cache/output present',
  },
  {
    path: '.playwright-cli',
    message: 'Playwright CLI output present',
  },
];

function listFiles(dirPath, results = []) {
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (ignoredDirs.has(entry.name)) {
      continue;
    }

    const absolutePath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      listFiles(absolutePath, results);
      continue;
    }

    results.push(absolutePath);
  }

  return results;
}

function isTextFile(filePath) {
  return TEXT_FILE_EXTENSIONS.has(path.extname(filePath));
}

function addFinding(findings, filePath, lineNumber, message) {
  findings.push({
    file: path.relative(ROOT, filePath),
    line: lineNumber,
    message,
  });
}

function scanContent(findings) {
  const files = listFiles(ROOT);

  for (const filePath of files) {
    if (!isTextFile(filePath)) {
      continue;
    }

    const relativePath = path.relative(ROOT, filePath);

    if (relativePath.startsWith('reports/')) {
      continue;
    }

    const contents = fs.readFileSync(filePath, 'utf8');
    const lines = contents.split(/\r?\n/);

    lines.forEach((line, index) => {
      if (/\/Users\/|[A-Za-z]:\\/.test(line)) {
        addFinding(findings, filePath, index + 1, 'Absolute local filesystem path found');
      }

      const emailMatch = line.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
      if (emailMatch && !/@example\.com$/i.test(emailMatch[0])) {
        addFinding(findings, filePath, index + 1, `Non-placeholder email found: ${emailMatch[0]}`);
      }

      const passwordMatch = line.match(/^APP_LOGIN_PASSWORD=(.+)$/);
      if (passwordMatch) {
        const value = passwordMatch[1].trim();
        const safePlaceholders = ['<replace-me>', 'example-password', 'changeme'];

        if (!safePlaceholders.includes(value.toLowerCase())) {
          addFinding(findings, filePath, index + 1, 'APP_LOGIN_PASSWORD does not use a safe placeholder');
        }
      }
    });
  }
}

function scanReports(findings) {
  const reportsDir = path.join(ROOT, 'reports');

  if (!fs.existsSync(reportsDir)) {
    return;
  }

  const files = listFiles(reportsDir);

  for (const filePath of files) {
    if (!isTextFile(filePath)) {
      continue;
    }

    const contents = fs.readFileSync(filePath, 'utf8');
    const lines = contents.split(/\r?\n/);

    lines.forEach((line, index) => {
      if (/\/Users\/|[A-Za-z]:\\/.test(line)) {
        addFinding(findings, filePath, index + 1, 'Absolute local filesystem path in report');
      }

      const emailMatch = line.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
      if (emailMatch && !/@example\.com$/i.test(emailMatch[0])) {
        addFinding(findings, filePath, index + 1, `Non-placeholder email in report: ${emailMatch[0]}`);
      }
    });
  }
}

function main() {
  const findings = [];

  for (const check of structuralChecks) {
    if (fs.existsSync(path.join(ROOT, check.path))) {
      findings.push({
        file: check.path,
        line: 0,
        message: check.message,
      });
    }
  }

  scanReports(findings);
  scanContent(findings);

  if (findings.length === 0) {
    console.log('Preflight passed: no open-source blockers found.');
    return;
  }

  console.error('Preflight failed:');
  for (const finding of findings) {
    const location = finding.line > 0 ? `${finding.file}:${finding.line}` : finding.file;
    console.error(`- ${location} - ${finding.message}`);
  }

  process.exitCode = 1;
}

main();
