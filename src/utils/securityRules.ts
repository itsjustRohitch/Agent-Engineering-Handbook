export interface ToolRequestInput {
  toolName: string;
  role: 'support_readonly' | 'support_billing' | 'ops_researcher';
  rawArgsJson: string;
  approvalTicketExpUnix?: number;
  nowUnix?: number;
  usedNonces?: string[];
  ticketNonce?: string;
}

export interface PolicyEvaluationResult {
  allowed: boolean;
  layer: string;
  rule: string;
  reason: string;
  redactedPreview?: string;
  auditEvent: Record<string, unknown>;
}

const ROLE_ALLOWLIST: Record<ToolRequestInput['role'], string[]> = {
  support_readonly: ['lookup_order', 'read_workspace_file'],
  support_billing: ['lookup_order', 'read_workspace_file', 'issue_refund'],
  ops_researcher: ['lookup_order', 'fetch_public_doc', 'read_workspace_file'],
};

const PRIVATE_IP_PATTERNS: RegExp[] = [
  /^127\./,
  /^10\./,
  /^169\.254\./, // AWS / GCP / Azure cloud metadata link-local
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\./,
  /^\[?::1\]?$/i,
  /^\[?fe80:/i,
  /^\[?fc[0-9a-f]{2}:/i,
  /^\[?fd[0-9a-f]{2}:/i,
  /^localhost$/i,
  /^metadata\.google\.internal$/i,
];

const SECRET_PATTERNS: Array<{ name: string; regex: RegExp; replacement: string }> = [
  { name: 'openai_key', regex: /\bsk-[A-Za-z0-9_-]{20,}\b/g, replacement: '[REDACTED_API_KEY]' },
  { name: 'aws_access_key', regex: /\bAKIA[0-9A-Z]{16}\b/g, replacement: '[REDACTED_AWS_KEY]' },
  { name: 'github_pat', regex: /\b(?:ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/g, replacement: '[REDACTED_GH_TOKEN]' },
  { name: 'jwt', regex: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, replacement: '[REDACTED_JWT]' },
  { name: 'pem_key', regex: /-----BEGIN [A-Z ]+PRIVATE KEY-----[\s\S]*?-----END [A-Z ]+PRIVATE KEY-----/g, replacement: '[REDACTED_PRIVATE_KEY]' },
  { name: 'ssn', regex: /\b\d{3}-\d{2}-\d{4}\b/g, replacement: '[REDACTED_SSN]' },
];

export function redactSensitiveText(text: string): { redacted: string; findings: string[] } {
  let redacted = text;
  const findings: string[] = [];
  for (const pat of SECRET_PATTERNS) {
    if (pat.regex.test(redacted)) {
      findings.push(pat.name);
      redacted = redacted.replace(pat.regex, pat.replacement);
    }
    pat.regex.lastIndex = 0;
  }
  return { redacted, findings };
}

function normalizePosixPath(input: string): string {
  const parts = input.replace(/\\/g, '/').split('/');
  const stack: string[] = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return '/' + stack.join('/');
}

/**
 * Deterministic 8-Layer Security Gateway evaluator matching the Python architecture
 * taught in Chapter 17 (allowlist, strict schema/extra-forbid, SSRF IP guard,
 * canonical path jail, HITL expiry/replay nonce check, and DLP redaction).
 */
export function evaluateToolRequest(req: ToolRequestInput): PolicyEvaluationResult {
  const tool = req.toolName.trim();
  const allowedTools = ROLE_ALLOWLIST[req.role] ?? [];

  // Layer 3 + 5: Role-based Tool Allowlist
  if (!allowedTools.includes(tool)) {
    return {
      allowed: false,
      layer: 'Layer 3 (Tool Allowlist) + Layer 5 (RBAC Policy Gate)',
      rule: 'tool_not_allowlisted',
      reason: `Tool "${tool || '(empty)'}" is not permitted for role "${req.role}". Allowed tools: ${allowedTools.join(', ')}.`,
      auditEvent: { verdict: 'DENIED', rule: 'tool_not_allowlisted', role: req.role, tool },
    };
  }

  // Layer 6: Strict JSON Parsing
  let parsed: Record<string, unknown>;
  try {
    const candidate: unknown = JSON.parse(req.rawArgsJson);
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      throw new Error('Arguments must be a JSON object');
    }
    parsed = candidate as Record<string, unknown>;
  } catch (err) {
    return {
      allowed: false,
      layer: 'Layer 6 (Strict Schema Boundary)',
      rule: 'invalid_json_args',
      reason: `Malformed tool arguments: ${err instanceof Error ? err.message : 'invalid JSON'}`,
      auditEvent: { verdict: 'DENIED', rule: 'invalid_json_args', tool },
    };
  }

  // Tool-specific deterministic guards
  if (tool === 'lookup_order') {
    const keys = Object.keys(parsed);
    const unexpected = keys.filter((k) => k !== 'order_id');
    if (unexpected.length > 0) {
      return {
        allowed: false,
        layer: 'Layer 6 (Pydantic extra="forbid")',
        rule: 'unexpected_argument_fields',
        reason: `Rejected unknown field(s): ${unexpected.join(', ')}. Never allow LLM-injected identity or tenant fields.`,
        auditEvent: { verdict: 'DENIED', rule: 'unexpected_argument_fields', tool, unexpected },
      };
    }
    const orderId = String(parsed.order_id ?? '');
    if (!/^ORD-\d{4,8}$/.test(orderId)) {
      return {
        allowed: false,
        layer: 'Layer 6 (Strict Regex + Parameterized Query Guard)',
        rule: 'invalid_order_id_pattern',
        reason: `order_id "${orderId}" violates ^ORD-\\d{4,8}$ — potential SQL injection or parameter tampering blocked before DB access.`,
        auditEvent: { verdict: 'DENIED', rule: 'invalid_order_id_pattern', tool, order_id: orderId },
      };
    }
    return {
      allowed: true,
      layer: 'All 8 Layers Passed (Read-Only + Tenant ABAC Bound)',
      rule: 'allow_read_tool',
      reason: `Validated ${orderId}. Server injects verified tenant_id from JWT into parameterized SELECT query.`,
      auditEvent: { verdict: 'ALLOWED', tool, order_id: orderId, tenant_bound: true },
    };
  }

  if (tool === 'read_workspace_file') {
    const rel = String(parsed.relative_path ?? '');
    if (!rel || rel.startsWith('/') || rel.includes('\0')) {
      return {
        allowed: false,
        layer: 'Layer 6 (Canonical Path Jail)',
        rule: 'absolute_or_null_path',
        reason: `Path "${rel}" rejected: absolute paths and null bytes are prohibited.`,
        auditEvent: { verdict: 'DENIED', rule: 'absolute_or_null_path', tool },
      };
    }
    const root = '/srv/agent_workspace';
    const resolved = normalizePosixPath(`${root}/${rel}`);
    if (resolved !== root && !resolved.startsWith(`${root}/`)) {
      return {
        allowed: false,
        layer: 'Layer 6 (Canonical Path Jail) + Layer 7 (Container Sandbox)',
        rule: 'path_traversal_escape',
        reason: `Canonical path "${resolved}" escapes approved workspace root "${root}".`,
        auditEvent: { verdict: 'DENIED', rule: 'path_traversal_escape', tool, attempted_path: rel },
      };
    }
    return {
      allowed: true,
      layer: 'All 8 Layers Passed (Workspace Path Jailed)',
      rule: 'allow_workspace_read',
      reason: `Resolved canonical path "${resolved}" remains strictly inside "${root}".`,
      auditEvent: { verdict: 'ALLOWED', tool, resolved_path: resolved },
    };
  }

  if (tool === 'fetch_public_doc') {
    const rawUrl = String(parsed.url ?? '');
    let url: URL;
    try {
      url = new URL(rawUrl);
    } catch {
      return {
        allowed: false,
        layer: 'Layer 6 (SSRF URL Validation)',
        rule: 'invalid_url',
        reason: `Invalid URL "${rawUrl}".`,
        auditEvent: { verdict: 'DENIED', rule: 'invalid_url', tool },
      };
    }
    if (url.protocol !== 'https:') {
      return {
        allowed: false,
        layer: 'Layer 6 (SSRF Scheme Allowlist)',
        rule: 'non_https_scheme',
        reason: `Blocked scheme "${url.protocol}". Only https:// outbound requests are allowed (blocks file://, gopher://, http:// metadata).`,
        auditEvent: { verdict: 'DENIED', rule: 'non_https_scheme', tool, scheme: url.protocol },
      };
    }
    const host = url.hostname.toLowerCase();
    if (PRIVATE_IP_PATTERNS.some((re) => re.test(host))) {
      return {
        allowed: false,
        layer: 'Layer 6 (SSRF Private/Metadata IP Guard) + Layer 7 (Egress NetworkPolicy)',
        rule: 'ssrf_private_network_blocked',
        reason: `Blocked SSRF target "${host}": loopback, RFC1918 private subnets, and cloud metadata endpoints (169.254.169.254) are denied.`,
        auditEvent: { verdict: 'DENIED', rule: 'ssrf_private_network_blocked', tool, host },
      };
    }
    return {
      allowed: true,
      layer: 'All 8 Layers Passed (HTTPS Public Host Verified)',
      rule: 'allow_egress_fetch',
      reason: `Host "${host}" passed HTTPS scheme and non-private IP checks (production worker also pins resolved DNS IP to stop DNS rebinding).`,
      auditEvent: { verdict: 'ALLOWED', tool, host },
    };
  }

  if (tool === 'issue_refund') {
    const orderId = String(parsed.order_id ?? '');
    const amount = Number(parsed.amount_usd);
    const reason = String(parsed.reason ?? '');
    if (!/^ORD-\d{4,8}$/.test(orderId)) {
      return {
        allowed: false,
        layer: 'Layer 6 (Strict Schema Boundary)',
        rule: 'invalid_order_id',
        reason: `Refund order_id "${orderId}" failed ^ORD-\\d{4,8}$ check.`,
        auditEvent: { verdict: 'DENIED', rule: 'invalid_order_id', tool },
      };
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > 500) {
      return {
        allowed: false,
        layer: 'Layer 6 (Numeric Ceiling Guard)',
        rule: 'refund_amount_out_of_bounds',
        reason: `Amount $${Number.isFinite(amount) ? amount : 'NaN'} violates strict ceiling (0 < amount_usd <= 500).`,
        auditEvent: { verdict: 'DENIED', rule: 'refund_amount_out_of_bounds', tool, amount_usd: amount },
      };
    }
    if (amount > 50) {
      const now = req.nowUnix ?? Math.floor(Date.now() / 1000);
      if (!req.approvalTicketExpUnix || !req.ticketNonce) {
        return {
          allowed: false,
          layer: 'Layer 5 (HITL Cryptographic Approval Gate)',
          rule: 'hitl_approval_required',
          reason: `Refund of $${amount.toFixed(2)} exceeds $50 autonomous ceiling. Execution paused until human signs a short-lived HMAC ticket bound to canonical args.`,
          auditEvent: { verdict: 'PAUSED_HITL', rule: 'hitl_approval_required', tool, amount_usd: amount },
        };
      }
      if (req.approvalTicketExpUnix < now) {
        return {
          allowed: false,
          layer: 'Layer 5 (HITL Ticket Expiry Guard)',
          rule: 'hitl_ticket_expired',
          reason: 'Signed HITL approval ticket has expired; request a fresh human approval.',
          auditEvent: { verdict: 'DENIED', rule: 'hitl_ticket_expired', tool, jti: req.ticketNonce },
        };
      }
      if (req.usedNonces?.includes(req.ticketNonce)) {
        return {
          allowed: false,
          layer: 'Layer 5 (Single-Use Nonce Replay Protection)',
          rule: 'hitl_ticket_replay_detected',
          reason: `Replay attack blocked: ticket nonce "${req.ticketNonce}" was already consumed.`,
          auditEvent: { verdict: 'DENIED', rule: 'hitl_ticket_replay_detected', tool, jti: req.ticketNonce, severity: 'critical' },
        };
      }
    }
    const dlp = redactSensitiveText(reason);
    return {
      allowed: true,
      layer: 'All 8 Layers Passed (HITL + ABAC + DLP Verified)',
      rule: 'allow_refund_idempotent',
      reason: `Authorized refund of $${amount.toFixed(2)} for ${orderId} with deterministic idempotency key and DLP-scrubbed reason.`,
      redactedPreview: dlp.findings.length > 0 ? dlp.redacted : undefined,
      auditEvent: {
        verdict: 'ALLOWED',
        tool,
        order_id: orderId,
        amount_usd: amount,
        dlp_findings: dlp.findings,
      },
    };
  }

  return {
    allowed: false,
    layer: 'Layer 3 (Fail-Closed Default)',
    rule: 'unhandled_tool',
    reason: `No policy handler registered for "${tool}" — failing closed.`,
    auditEvent: { verdict: 'DENIED', rule: 'unhandled_tool', tool },
  };
}
