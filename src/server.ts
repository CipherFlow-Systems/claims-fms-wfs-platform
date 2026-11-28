import express from 'express';
import { claimsRouter } from './routes/claims';

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'claims-fms-wfs-platform' });
});

app.get('/', (_req, res) => {
  res.type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>AXA UK Claims FMS/WFS Platform</title>
  </head>
  <body>
    <main>
      <h1>AXA UK Claims FMS/WFS Platform</h1>
      <p>System-under-test baseline running.</p>
      <pre id="claims-output">Loading claims...</pre>
    </main>
    <script>
      fetch('/api/claims')
        .then((r) => r.json())
        .then((data) => {
          document.getElementById('claims-output').textContent = JSON.stringify(data, null, 2);
        });
    </script>
  </body>
</html>`);
});

app.use('/api', claimsRouter);

app.listen(port, () => {
  console.log(`claims-fms-wfs-platform listening on http://localhost:${port}`);
});
