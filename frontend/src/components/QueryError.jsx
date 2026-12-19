import Alert from './Alert.jsx';
import Button from './Button.jsx';
import Forbidden from '../pages/Forbidden.jsx';
import NotFound from '../pages/NotFound.jsx';

export default function QueryError({ error, onRetry }) {
  if (error.status === 403) return <Forbidden />;
  if (error.status === 404) return <NotFound />;
  return (
    <Alert tone="danger" title="Something went wrong">
      {error.message}{' '}
      {onRetry && <Button size="sm" variant="ghost" onClick={onRetry}>Retry</Button>}
    </Alert>
  );
}