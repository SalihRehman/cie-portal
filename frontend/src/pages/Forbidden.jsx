import { Link } from 'react-router-dom';

export default function Forbidden() {
  return (
    <section>
      <h1>Access denied</h1>
      <p className="muted">You do not have permission to view this page.</p>
      <Link to="/dashboard">Back to dashboard</Link>
    </section>
  );
}