import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="glow-border mx-auto max-w-md rounded-xl bg-[#0b0b0b] p-10 text-center">
      <p className="text-sm font-medium tabular-nums text-neutral-400">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-white glow-text">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-neutral-400">
        The page you are looking for does not exist or has been moved
      </p>
      <Link
        to="/feed"
        className="btn-neon-solid mt-6 inline-block rounded-lg px-5 py-2.5 text-sm font-semibold"
      >
        Go to Feed
      </Link>
    </section>
  );
}
