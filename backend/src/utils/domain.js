export const STAGES = ['source_monitoring', 'content_generation', 'quality_check', 'publishing'];

export const METRICS = {
  source_monitoring: ['feed_fetch_success_rate', 'duplicate_item_ratio', 'valid_url'],
  content_generation: ['json_parse_success_rate', 'brand_tone_match_rate', 'platform_limit_violations'],
  quality_check: ['qc_pass_rate', 'avg_qc_score', 'qc_fallback_rate'],
  publishing: ['publish_success_rate', 'avg_publish_latency_ms', 'oauth_refresh_success_rate'],
};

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

export const SEVERITIES = ['low', 'medium', 'high', 'critical'];
export const DEFECT_STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
export const IMPACTS = ['low', 'medium', 'high'];
export const PRIORITIES = ['P1', 'P2', 'P3'];
export const IMPROVEMENT_STATUSES = ['open', 'planned', 'done'];