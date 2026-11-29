import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel-machined p-6 md:p-8 max-w-xl">
      <p className="font-pixel text-xs text-high-risk">[ 404 // ROUTE NOT FOUND ]</p>
      <h1 className="font-pixel text-2xl mt-2 text-text-primary">Not found</h1>
      <p className="text-sm text-text-secondary mt-3 leading-relaxed">
        The page you tried to open does not exist. Use the navigation rail or
        the link below to start a new investigation.
      </p>
      <Link href="/" className="btn-secondary mt-5">
        Back to investigate
      </Link>
    </div>
  );
}
