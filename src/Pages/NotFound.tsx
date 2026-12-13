import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-6 text-center">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wider text-main">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-slate-500">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-2xl bg-main px-6 py-3 text-sm font-bold text-white hover:opacity-95"
        >
          Go Home
        </Link>
      </div>
    </main>
  );
}
