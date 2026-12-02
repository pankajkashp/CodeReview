import { Link } from "react-router-dom";
import { BrandMark } from "./BrandMark.jsx";
import "../../styles/closing.css";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <Link to="/" className="site-footer-brand" aria-label="CodeSage home">
          <BrandMark size={22} />
          <span>CodeSage</span>
        </Link>
        <nav className="site-footer-links" aria-label="Footer">
          <Link to="/about">About</Link>
          <a href="https://github.com/pankajkashp/CodeReview" target="_blank" rel="noreferrer">
            Source on GitHub
          </a>
        </nav>
        <p className="site-footer-note">© {new Date().getFullYear()} CodeSage</p>
      </div>
    </footer>
  );
}
