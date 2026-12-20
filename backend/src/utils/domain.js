export const STAGE_SLUGS = {
  source: 'source_monitoring',
  generation: 'content_generation',
  qc: 'quality_check',
  publishing: 'publishing',
};

export const GATE_RULES = {
  source_monitoring: [
    { metric: 'feed_fetch_success_rate', op: '>=', threshold: 0.95 },
    { metric: 'duplicate_item_ratio', op: '<=', threshold: 0.05 },
    { metric: 'valid_url', op: '>=', threshold: 0.99 },
  ],
  content_generation: [
    { metric: 'json_parse_success_rate', op: '>=', threshold: 0.98 },
    { metric: 'brand_tone_match_rate', op: '>=', threshold: 0.9 },
    { metric: 'platform_limit_violations', op: '<=', threshold: 0.02 },
  ],
  quality_check: [
    { metric: 'qc_pass_rate', op: '>=', threshold: 0.85 },
    { metric: 'avg_qc_score', op: '>=', threshold: 7.0 },
    { metric: 'qc_fallback_rate', op: '<=', threshold: 0.05 },
  ],
  publishing: [
    { metric: 'publish_success_rate', op: '>=', threshold: 0.95 },
    { metric: 'avg_publish_latency_ms', op: '<=', threshold: 8000 },
    { metric: 'oauth_refresh_success_rate', op: '>=', threshold: 0.99 },
  ],
};

export const STAGES = Object.keys(GATE_RULES);
export const METRICS = Object.fromEntries(
  Object.entries(GATE_RULES).map(([stage, rules]) => [stage, rules.map((rule) => rule.metric)])
);

export const SEVERITIES = ['low', 'medium', 'high', 'critical'];
export const DEFECT_STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
export const IMPACTS = ['low', 'medium', 'high'];
export const PRIORITIES = ['P1', 'P2', 'P3'];

export const TAXONOMY = {
  AI_CONTENT: ['hallucination', 'off_brand_tone', 'platform_limit_exceeded', 'missing_media', 'json_parse_failure', 'low_qc_score'],
  PUBLISHING: ['oauth_expired', 'rate_limited', 'adapter_timeout', 'media_upload_failed', 'unsupported_feature'],
  STATE: ['invalid_transition', 'stuck_in_review', 'publish_without_approval'],
  TENANT: ['cross_tenant_read', 'cross_tenant_write', 'missing_org_filter'],
};

export const STATE_NEXT = {
  DRAFT: ['NEEDS_REVIEW', 'APPROVED'],
  NEEDS_REVIEW: ['APPROVED', 'DRAFT'],
  APPROVED: ['SCHEDULED'],
  SCHEDULED: ['PUBLISHED', 'FAILED'],
  FAILED: ['SCHEDULED', 'NEEDS_REVIEW'],
  PUBLISHED: [],
};
export const STATES = Object.keys(STATE_NEXT);

export const label = (value) => String(value)
  .replace(/_/g, ' ')
  .replace(/\b\w/g, (character) => character.toUpperCase());