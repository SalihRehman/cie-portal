import Card from '../components/Card.jsx';

const roles = [
  ['Viewer', 'Read dashboards, gates, defects, tests and improvements.'],
  ['Editor', 'Everything a Viewer can do, plus create defects, improvements and metrics.'],
  ['Admin', 'Everything an Editor can do, plus manage users in the organization.'],
];

const stack = ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'PostgreSQL'];

export default function About() {
  return (
    <>
      <h1>About CIE Portal</h1>
      <p className="muted">
        A Web Technology semester project: a multi-tenant portal for content quality data produced by the Content Intelligence Engine.
      </p>

      <section aria-labelledby="stack-h" className="block">
        <h2 id="stack-h">Stack</h2>
        <ul className="chips">
          {stack.map((s) => <li key={s} className="chip">{s}</li>)}
        </ul>
      </section>

      <section aria-labelledby="roles-h" className="block">
        <h2 id="roles-h">Roles</h2>
        <div className="grid grid--3">
          {roles.map(([name, text]) => (
            <Card key={name} title={name} hover><p className="muted">{text}</p></Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="sec-h" className="block">
        <h2 id="sec-h">Security and tenancy</h2>
        <p>
          Every request is authenticated with a JWT. Each tenant table carries an <code>org_id</code>, every query filters on it, and the API re-checks the caller&apos;s role on every endpoint.
        </p>
      </section>
    </>
  );
}