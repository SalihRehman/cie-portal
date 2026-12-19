import { useState } from 'react';
import Alert from '../components/Alert.jsx';
import Badge from '../components/Badge.jsx';
import Card from '../components/Card.jsx';
import Select from '../components/Select.jsx';
import { STATE_NEXT, STATES, label } from '../utils/domain.js';

const NODE = {
  DRAFT: [100, 160], NEEDS_REVIEW: [300, 70], APPROVED: [300, 250],
  FAILED: [500, 70], SCHEDULED: [500, 250], PUBLISHED: [700, 250],
};
const HW = 60;
const HH = 20;

const edges = STATES.flatMap((from) => STATE_NEXT[from].map((to) => ({ from, to })));

function path(from, to) {
  const [x1, y1] = NODE[from];
  const [x2, y2] = NODE[to];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const t = Math.min(HW / Math.abs(ux || 1e-6), HH / Math.abs(uy || 1e-6));
  const sx = x1 + ux * t;
  const sy = y1 + uy * t;
  const ex = x2 - ux * (t + 4);
  const ey = y2 - uy * (t + 4);
  const reverse = STATE_NEXT[to].includes(from);
  const off = reverse ? 24 : 0;
  const cx = (sx + ex) / 2 - uy * off;
  const cy = (sy + ey) / 2 + ux * off;
  return `M${sx},${sy} Q${cx},${cy} ${ex},${ey}`;
}

export default function StateMachine() {
  const [selected, setSelected] = useState(null);
  const [from, setFrom] = useState('DRAFT');
  const [to, setTo] = useState('APPROVED');
  const options = STATES.map((s) => ({ value: s, label: label(s) }));
  const valid = STATE_NEXT[from].includes(to);

  return (
    <>
      <h1>State machine</h1>
      <p className="muted">Content moves through six states. Only the transitions shown here are valid. Select a state to highlight where it can go.</p>

      <Card className="block">
        <svg className="fsm" viewBox="0 0 800 320" role="group" aria-label="Content state machine diagram">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
            </marker>
          </defs>
          {edges.map((e) => {
            const active = selected === e.from;
            return (
              <path
                key={`${e.from}-${e.to}`}
                d={path(e.from, e.to)}
                className={`fsm__edge${active ? ' fsm__edge--active' : ''}${selected && !active ? ' fsm__edge--dim' : ''}`}
                markerEnd="url(#arrow)"
              />
            );
          })}
          {STATES.map((s) => {
            const [x, y] = NODE[s];
            const target = selected && STATE_NEXT[selected].includes(s);
            return (
              <g
                key={s}
                className={`fsm__node${selected === s ? ' fsm__node--selected' : ''}${target ? ' fsm__node--target' : ''}`}
                transform={`translate(${x - HW},${y - HH})`}
                role="button"
                tabIndex={0}
                aria-pressed={selected === s}
                aria-label={`${label(s)}. Can move to: ${STATE_NEXT[s].map(label).join(', ') || 'nothing (final)'}`}
                onClick={() => setSelected(selected === s ? null : s)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSelected(selected === s ? null : s))}
              >
                <rect width={HW * 2} height={HH * 2} rx="10" />
                <text x={HW} y={HH + 4} textAnchor="middle">{label(s)}</text>
              </g>
            );
          })}
        </svg>
      </Card>

      <div className="grid grid--2 block">
        <Card title="Check a transition">
          <div className="grid grid--2">
            <Select id="from" label="From" value={from} onChange={(e) => setFrom(e.target.value)} options={options} />
            <Select id="to" label="To" value={to} onChange={(e) => setTo(e.target.value)} options={options} />
          </div>
          <div className="block">
            <Alert tone={valid ? 'success' : 'danger'} title={valid ? 'Valid transition' : 'Invalid transition'}>
              {label(from)} → {label(to)} {valid ? 'is allowed.' : 'is not allowed.'}
            </Alert>
          </div>
        </Card>

        <Card title="Allowed transitions">
          <dl className="specs">
            {STATES.map((s) => (
              <div key={s} className="specs__row">
                <dt>{label(s)}</dt>
                <dd>
                  {STATE_NEXT[s].length ? (
                    <ul className="chips">{STATE_NEXT[s].map((n) => <li key={n}><Badge tone="info">{n}</Badge></li>)}</ul>
                  ) : (
                    <Badge tone="neutral">final</Badge>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );
}