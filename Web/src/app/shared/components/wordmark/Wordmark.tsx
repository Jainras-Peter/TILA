import { Link } from 'react-router-dom';

export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" className="public-wordmark" aria-label="Tila home" onClick={onClick}>
      <span className="public-wordmark__mark" aria-hidden="true">T</span>
      Tila
    </Link>
  );
}
