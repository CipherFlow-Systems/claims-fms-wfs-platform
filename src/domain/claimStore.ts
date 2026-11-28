export type WorkflowStage = 'FNOL_INTAKE' | 'WFS_ASSESSMENT' | 'FMS_RESERVE_APPROVED' | 'SETTLED';

export interface ClaimRecord {
  id: string;
  policyNumber: string;
  claimantName: string;
  incidentSummary: string;
  stage: WorkflowStage;
  assignedQueue: string;
  reserveAmountGbp: number;
  updatedAt: string;
}

class ClaimStore {
  private claims = new Map<string, ClaimRecord>();
  private counter = 1000;

  constructor() {
    this.seed();
  }

  private seed(): void {
    const initial: ClaimRecord = {
      id: 'CLM-1000',
      policyNumber: 'AXA-UK-884120',
      claimantName: 'Alex Morgan',
      incidentSummary: 'Minor rear-end collision on A406',
      stage: 'WFS_ASSESSMENT',
      assignedQueue: 'UK-MOTOR-WFS-01',
      reserveAmountGbp: 1850,
      updatedAt: new Date().toISOString(),
    };
    this.claims.set(initial.id, initial);
  }

  list(): ClaimRecord[] {
    return Array.from(this.claims.values());
  }

  get(id: string): ClaimRecord | undefined {
    return this.claims.get(id);
  }

  createFnol(input: {
    policyNumber: string;
    claimantName: string;
    incidentSummary: string;
  }): ClaimRecord {
    this.counter += 1;
    const id = `CLM-${this.counter}`;
    const record: ClaimRecord = {
      id,
      policyNumber: input.policyNumber.trim(),
      claimantName: input.claimantName.trim(),
      incidentSummary: input.incidentSummary.trim(),
      stage: 'FNOL_INTAKE',
      assignedQueue: 'UK-FNOL-TRIAGE',
      reserveAmountGbp: 0,
      updatedAt: new Date().toISOString(),
    };
    this.claims.set(id, record);
    return record;
  }

  routeWorkflow(id: string, assignedQueue: string): ClaimRecord | undefined {
    const current = this.claims.get(id);
    if (!current) return undefined;
    const updated: ClaimRecord = {
      ...current,
      assignedQueue: assignedQueue.trim(),
      stage: 'WFS_ASSESSMENT',
      updatedAt: new Date().toISOString(),
    };
    this.claims.set(id, updated);
    return updated;
  }

  setReserve(id: string, reserveAmountGbp: number, settle = false): ClaimRecord | undefined {
    const current = this.claims.get(id);
    if (!current) return undefined;
    const updated: ClaimRecord = {
      ...current,
      reserveAmountGbp,
      stage: settle ? 'SETTLED' : 'FMS_RESERVE_APPROVED',
      updatedAt: new Date().toISOString(),
    };
    this.claims.set(id, updated);
    return updated;
  }
}

export const claimStore = new ClaimStore();
