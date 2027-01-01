import './NotFound.css';
import { Link } from 'react-router-dom';
import { Home, AlertCircle } from 'lucide-react';

function NotFound() {
  return (
    <div className="not-found-page">
      <AlertCircle size={55} />
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <p>Sorry! The page you are looking for doesn't exist.</p>

      <Link to="/" className="primary-button">
        <Home size={17} />
        Back to Dashboard
      </Link>
    </div>
  );
}

export default NotFound;