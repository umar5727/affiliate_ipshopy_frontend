import { Link } from 'react-router-dom';

export const NotFoundPage = () => {
  return (
    <section>
      <div className="container card not-found">
        <h1>Lost your way?</h1>
        <p className="muted">This route does not exist yet. Head back to the dashboard to continue building the affiliate experience.</p>
        <Link to="/" className="button button--primary">
          Return home
        </Link>
      </div>
    </section>
  );
};

