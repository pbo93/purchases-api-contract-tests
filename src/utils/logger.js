// Structured JSON logger. One line per event, written to stdout and logs/app.log.
// Each line carries the layer (server, controller, middleware, service, repository, model)
// and the component, so errors can be traced across layers.
// LOG_LEVEL env: debug | info (default) | warn | error.
const fs = require('fs');
const path = require('path');

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const minLevel = LEVELS[process.env.LOG_LEVEL] || LEVELS.info;

const logDir = path.join(__dirname, '..', '..', 'logs');
fs.mkdirSync(logDir, { recursive: true });
const logFile = path.join(logDir, 'app.log');

function createLogger(layer, component) {
  const write = (level, msg, meta) => {
    if (LEVELS[level] < minLevel) return;
    const line = JSON.stringify({
      time: new Date().toISOString(),
      level,
      layer,
      component,
      msg,
      ...(meta && { meta }),
    });
    (level === 'error' ? console.error : console.log)(line);
    fs.appendFile(logFile, line + '\n', () => {});
  };

  return {
    debug: (msg, meta) => write('debug', msg, meta),
    info: (msg, meta) => write('info', msg, meta),
    warn: (msg, meta) => write('warn', msg, meta),
    error: (msg, meta) => write('error', msg, meta),
  };
}

module.exports = { createLogger };
