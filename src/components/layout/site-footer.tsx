import Link from "next/link";
import { Sparkles } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Link className="brand footer-brand" href="/"><span className="brand-mark"><Sparkles size={15} /></span><span>visioncraft<span className="brand-ai">.ai</span></span></Link>
          <p>Dream it. Visualise it. Create it.</p>
        </div>
        <div className="footer-links">
          <Link href="/about">Our approach</Link>
          <Link href="/create">Create a board</Link>
          <Link href="/saved">Saved boards</Link>
        </div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} VisionCraft AI</span><span>Made for the life you’re becoming.</span></div>
    </footer>
  );
}
