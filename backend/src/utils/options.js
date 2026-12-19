import { label } from './domain.js';

export const SEVERITIES = ['low', 'medium', 'high', 'critical'];
export const DEFECT_STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
export const IMPACTS = ['low', 'medium', 'high'];
export const PRIORITIES = ['P1', 'P2', 'P3'];
export const IMPROVEMENT_STATUSES = ['open', 'planned', 'done'];
export const EDITOR_ROLES = ['admin', 'editor'];

export const opts = (list) => list.map((v) => ({ value: v, label: label(v) }));