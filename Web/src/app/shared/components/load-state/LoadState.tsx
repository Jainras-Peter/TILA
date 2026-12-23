import { Button } from '../button/Button';

export function LoadState({ error, loading, onRetry }: { error?: string; loading: string; onRetry?: () => void }) {
  if (!error) return <p role="status" className="text-muted">{loading}</p>;
  return (
    <div role="alert" className="card flex flex-wrap items-center justify-between gap-3 p-5">
      {error}
      {onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
