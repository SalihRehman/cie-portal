export const GATES = [
  {
    slug: 'source', key: 'source_monitoring', label: 'Source Monitoring',
    blurb: 'Feeds are fetched reliably, deduplicated and contain valid URLs.',
    metrics: [
      { key: 'feed_fetch_success_rate', op: '>=', threshold: 0.95 },
      { key: 'duplicate_item_ratio', op: '<=', threshold: 0.05 },
      { key: 'valid_url', op: '>=', threshold: 0.99 },
    ],
  },
  {
    slug: 'generation', key: 'content_generation', label: 'Content Generation',
    blurb: 'AI output parses cleanly, matches brand tone and respects platform limits.',
    metrics: [
      { key: 'json_parse_success_rate', op: '>=', threshold: 0.98 },
      { key: 'brand_tone_match_rate', op: '>=', threshold: 0.9 },
      { key: 'platform_limit_violations', op: '<=', threshold: 0.02 },
    ],
  },
  {
    slug: 'qc', key: 'quality_check', label: 'Quality Check',
    blurb: 'Automated QC passes content with strong scores and few fallbacks.',
    metrics: [
      { key: 'qc_pass_rate', op: '>=', threshold: 0.85 },
      { key: 'avg_qc_score', op: '>=', threshold: 7.0 },
      { key: 'qc_fallback_rate', op: '<=', threshold: 0.05 },
    ],
  },
  {
    slug: 'publishing', key: 'publishing', label: 'Publishing',
    blurb: 'Posts publish quickly and reliably with healthy OAuth tokens.',
    metrics: [
      { key: 'publish_success_rate', op: '>=', threshold: 0.95 },
      { key: 'avg_publish_latency_ms', op: '<=', threshold: 8000 },
      { key: 'oauth_refresh_success_rate', op: '>=', threshold: 0.99 },
    ],
  },
];

export const STATE_NEXT = {
  DRAFT: ['NEEDS_REVIEW', 'APPROVED'],
  NEEDS_REVIEW: ['APPROVED', 'DRAFT'],
  APPROVED: ['SCHEDULED'],
  SCHEDULED: ['PUBLISHED', 'FAILED'],
  FAILED: ['SCHEDULED', 'NEEDS_REVIEW'],
  PUBLISHED: [],
};

export const STATES = Object.keys(STATE_NEXT);

export const TAXONOMY = {
  AI_CONTENT: ['hallucination', 'off_brand_tone', 'platform_limit_exceeded', 'missing_media', 'json_parse_failure', 'low_qc_score'],
  PUBLISHING: ['oauth_expired', 'rate_limited', 'adapter_timeout', 'media_upload_failed', 'unsupported_feature'],
  STATE: ['invalid_transition', 'stuck_in_review', 'publish_without_approval'],
  TENANT: ['cross_tenant_read', 'cross_tenant_write', 'missing_org_filter'],
};

export const label = (s) => s.replace(/_/g, ' ');