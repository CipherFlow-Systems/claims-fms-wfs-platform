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
    <style>
      body { font-family: system-ui, sans-serif; max-width: 900px; margin: 2rem auto; padding: 0 1rem; }
      section { border: 1px solid #ccc; padding: 1rem; margin-bottom: 1rem; border-radius: 6px; }
      label { display: block; margin-top: 0.5rem; font-weight: 600; }
      input, select, button { padding: 0.4rem; margin-top: 0.25rem; width: 100%%; max-width: 400px; display: block; }
      button { margin-top: 0.75rem; background: #00008f; color: white; border: none; cursor: pointer; font-weight: bold; }
      pre { background: #f4f4f4; padding: 1rem; overflow-x: auto; }
    </style>
  </head>
  <body>
    <main>
      <h1>AXA UK Claims FMS/WFS Platform</h1>
      <section>
        <h2>1. FNOL Intake</h2>
        <form id="fnol-form" data-testid="fnol-form">
          <label>Policy Number <input name="policyNumber" data-testid="fnol-policy" placeholder="AXA-UK-991001" required /></label>
          <label>Claimant Name <input name="claimantName" data-testid="fnol-claimant" placeholder="Jane Doe" required /></label>
          <label>Incident Summary <input name="incidentSummary" data-testid="fnol-summary" placeholder="Windscreen damage on M25" required /></label>
          <button type="submit" data-testid="fnol-submit">Submit FNOL</button>
        </form>
      </section>
      <section>
        <h2>2. WFS Queue Routing</h2>
        <form id="wfs-form" data-testid="wfs-form">
          <label>Claim ID <input name="claimId" data-testid="wfs-claim-id" placeholder="CLM-1001" required /></label>
          <label>Target Queue <input name="assignedQueue" data-testid="wfs-queue" placeholder="UK-MOTOR-WFS-02" required /></label>
          <button type="submit" data-testid="wfs-submit">Route Claim</button>
        </form>
      </section>
      <section>
        <h2>3. FMS Financial Reserve & Settlement</h2>
        <form id="fms-form" data-testid="fms-form">
          <label>Claim ID <input name="claimId" data-testid="fms-claim-id" placeholder="CLM-1001" required /></label>
          <label>Reserve Amount (GBP) <input name="reserveAmountGbp" type="number" data-testid="fms-amount" placeholder="2500" required /></label>
          <label><input name="settle" type="checkbox" data-testid="fms-settle" style="width:auto;display:inline;" /> Mark as Settled</label>
          <button type="submit" data-testid="fms-submit">Update FMS Reserve</button>
        </form>
      </section>
      <section>
        <h2>Live Claims Ledger</h2>
        <pre id="claims-output" data-testid="claims-output">Loading claims...</pre>
      </section>
    </main>
    <script>
      async function refreshClaims() {
        const r = await fetch('/api/claims');
        const data = await r.json();
        document.getElementById('claims-output').textContent = JSON.stringify(data, null, 2);
      }
      document.getElementById('fnol-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        await fetch('/api/claims/fnol', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(fd))
        });
        e.target.reset();
        await refreshClaims();
      });
      document.getElementById('wfs-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const id = fd.get('claimId');
        await fetch(`/api/claims/${id}/wfs/route`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ assignedQueue: fd.get('assignedQueue') })
        });
        e.target.reset();
        await refreshClaims();
      });
      document.getElementById('fms-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const id = fd.get('claimId');
        await fetch(`/api/claims/${id}/fms/reserve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reserveAmountGbp: Number(fd.get('reserveAmountGbp')),
            settle: fd.get('settle') === 'on'
          })
        });
        e.target.reset();
        await refreshClaims();
      });
      refreshClaims();
    </script>
  </body>
</html>`);
});

app.use('/api', claimsRouter);

app.listen(port, () => {
  console.log(`claims-fms-wfs-platform listening on http://localhost:${port}`);
});
