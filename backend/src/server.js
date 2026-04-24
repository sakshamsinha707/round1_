const cors = require('cors');
const dotenv = require('dotenv');
const express = require('express');

const { buildBfhlResponse } = require('./bfhl');

dotenv.config();

function createApp() {
  const app = express();

  app.use(cors({ origin: '*' }));
  app.use(express.json({ limit: '256kb' }));

  app.get('/', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.post('/bfhl', (request, response) => {
    const { data } = request.body ?? {};

    if (!Array.isArray(data) || data.some((entry) => typeof entry !== 'string')) {
      return response.status(400).json({
        error: 'Request body must be a JSON object with a "data" array of strings.',
      });
    }

    return response.status(200).json(buildBfhlResponse(data));
  });

  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return response.status(400).json({ error: 'Invalid JSON request body.' });
    }

    console.error(error);
    return response.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  const app = createApp();

  app.listen(port, () => {
    console.log(`SRM /bfhl API listening on port ${port}`);
  });
}

module.exports = {
  createApp,
};
