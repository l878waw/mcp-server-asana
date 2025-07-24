const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createRequire } = require('module');

function loadVersion(nodeEnv, injected) {
  const file = path.join(__dirname, '..', 'src', 'version.ts');
  let code = fs.readFileSync(file, 'utf8').replace('export const VERSION', 'var VERSION');
  const context = {
    require: createRequire(file),
    process: { env: { NODE_ENV: nodeEnv } },
    __VERSION__: injected
  };
  vm.createContext(context);
  vm.runInContext(code, context, { filename: file });
  return context.VERSION;
}

function devTest() {
  const pkg = require('../package.json');
  const version = loadVersion('development');
  assert.strictEqual(version, pkg.version, 'VERSION should match package.json in development');
  console.log('Development version test passed');
}

function prodTest() {
  const version = loadVersion('production', '1.2.3');
  assert.strictEqual(version, '1.2.3', 'VERSION should use injected constant in production');
  console.log('Production version test passed');
}

devTest();
prodTest();

