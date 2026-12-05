import Link from 'next/link';

export default function NotFound() {
  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
      <div>
        <p className="label" style={{ margin: 0 }}>404 · This page does not exist</p>
        <p style={{ margin: '24px 0 0' }}>
          <Link className="btn" href="/">
            Back to the index
          </Link>
        </p>
      </div>
    </main>
  );
}
