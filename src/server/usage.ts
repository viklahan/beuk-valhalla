// PUBLIC-HOOK: usage — Character-based metering interface with structured JSON stdout default and DB placeholder.
export type UsageOutcome = 'ok' | 'error' | 'rate_limited' | 'auth_failed';

export interface UsageEvent {
  principalId: string;
  route: string;
  model: string;
  characterCount: number;
  timestamp: string;
  outcome: UsageOutcome;
}

export interface UsageRecorder {
  record(event: UsageEvent): Promise<void>;
}

export class StdoutJsonUsageRecorder implements UsageRecorder {
  private readonly writeLine: (line: string) => void;

  constructor(writeLine: (line: string) => void = (line) => {
    process.stdout.write(`${line}\n`);
  }) {
    this.writeLine = writeLine;
  }

  async record(event: UsageEvent): Promise<void> {
    const payload = {
      type: 'usage',
      principalId: event.principalId,
      route: event.route,
      model: event.model,
      characterCount: event.characterCount,
      timestamp: event.timestamp,
      outcome: event.outcome,
    };
    this.writeLine(JSON.stringify(payload));
  }
}

// PUBLIC-HOOK: usage — Placeholder database usage sink that fails closed until configured.
export class DatabaseUsageRecorder implements UsageRecorder {
  constructor(_options?: { connectionString?: string }) {
    throw new Error('Database usage sink not configured');
  }

  async record(_event: UsageEvent): Promise<void> {
    throw new Error('Database usage sink not configured');
  }
}
