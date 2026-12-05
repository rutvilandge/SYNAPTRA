// Vercel treats JavaScript functions in this directory as CommonJS. Load the
// compiled Express app dynamically because the API workspace is native ESM.
/* global module */
module.exports = async function handler(request, response) {
  const { default: app } = await import('../apps/api/dist/index.js');
  return app(request, response);
};
