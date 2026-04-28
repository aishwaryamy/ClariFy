import cors from 'cors';
import express from 'express';

import { env } from './env';
import { plaidRouter } from './routes/plaid';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_request, response) => {
  response.json({
    ok: true,
    service: 'daily-money-clarity-backend',
    timestamp: new Date().toISOString(),
  });
});

app.use('/plaid', plaidRouter);

app.listen(env.port, () => {
  console.log(`Daily Money Clarity backend listening on http://localhost:${env.port}`);
});
