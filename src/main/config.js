// Tiny JSON settings store in Electron's userData folder.
const { app } = require('electron');
const fs = require('fs');
const path = require('path');

const file = () => path.join(app.getPath('userData'), 'config.json');
let cfg = {};

function load() {
  try { cfg = JSON.parse(fs.readFileSync(file(), 'utf8')) || {}; } catch { cfg = {}; }
}

const get = (key, fallback) => (cfg[key] === undefined ? fallback : cfg[key]);

function set(patch) {
  cfg = { ...cfg, ...patch };
  try { fs.writeFileSync(file(), JSON.stringify(cfg, null, 2)); } catch (err) { console.error('[config]', err.message); }
}

module.exports = { load, get, set };
