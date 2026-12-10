import serverless from 'serverless-http';
import app, { ensureBooted } from '../../server/index.js';

const serverlessHandler = serverless(app);

export const handler = async (event, context) => {
  await ensureBooted();
  return serverlessHandler(event, context);
};
