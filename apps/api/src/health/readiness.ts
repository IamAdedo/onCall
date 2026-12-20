/** Injection token for readiness checks (FR-OPS-01). */
export const READINESS_CHECKS = Symbol('READINESS_CHECKS');

export interface ReadinessCheck {
  readonly name: string;
  check: () => Promise<boolean> | boolean;
}

export interface ReadinessResponse {
  status: 'ready' | 'not_ready';
  checks: Record<string, boolean>;
}
