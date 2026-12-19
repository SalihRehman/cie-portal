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