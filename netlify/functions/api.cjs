const serverless = require('serverless-http');

let cachedHandler = null;

exports.handler = async (event, context) => {
  if (!cachedHandler) {
    const mod = await import('../../server/index.js');
    await mod.ensureBooted();
    cachedHandler = serverless(mod.default);
  }
  return cachedHandler(event, context);
};
