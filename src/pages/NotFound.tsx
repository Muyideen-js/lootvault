import { Link } from "react-router-dom";
import { PackArt } from "../components/PackArt";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <PackArt tier="silver" className="float w-32 opacity-80" />
      <p className="mt-6 font-mono text-sm text-muted">404</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold">This pack was empty.</h1>
      <p className="mt-2 text-muted">The page you were looking for isn't in the vault.</p>
      <div className="mt-6 flex gap-2">
        <Link to="/" className="btn-primary">
          Back home
        </Link>
        <Link to="/open" className="btn-ghost">
          Open a pack
        </Link>
      </div>
    </div>
  );
}
