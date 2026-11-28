import { Router } from 'express';
import { claimStore } from '../domain/claimStore';

export const claimsRouter = Router();

claimsRouter.get('/claims', (_req, res) => {
  res.json({ claims: claimStore.list() });
});

claimsRouter.get('/claims/:id', (req, res) => {
  const claim = claimStore.get(req.params.id);
  if (!claim) {
    return res.status(404).json({ error: 'Claim not found' });
  }
  return res.json(claim);
});

claimsRouter.post('/claims/fnol', (req, res) => {
  const { policyNumber, claimantName, incidentSummary } = req.body ?? {};
  if (!policyNumber || !claimantName || !incidentSummary) {
    return res.status(400).json({
      error: 'policyNumber, claimantName, and incidentSummary are required',
    });
  }
  const created = claimStore.createFnol({ policyNumber, claimantName, incidentSummary });
  return res.status(201).json(created);
});

claimsRouter.post('/claims/:id/wfs/route', (req, res) => {
  const { assignedQueue } = req.body ?? {};
  if (!assignedQueue) {
    return res.status(400).json({ error: 'assignedQueue is required' });
  }
  const updated = claimStore.routeWorkflow(req.params.id, assignedQueue);
  if (!updated) {
    return res.status(404).json({ error: 'Claim not found' });
  }
  return res.json(updated);
});

claimsRouter.post('/claims/:id/fms/reserve', (req, res) => {
  const amount = Number(req.body?.reserveAmountGbp);
  const settle = Boolean(req.body?.settle);
  if (Number.isNaN(amount) || amount < 0) {
    return res.status(400).json({ error: 'reserveAmountGbp must be a non-negative number' });
  }
  const updated = claimStore.setReserve(req.params.id, amount, settle);
  if (!updated) {
    return res.status(404).json({ error: 'Claim not found' });
  }
  return res.json(updated);
});
