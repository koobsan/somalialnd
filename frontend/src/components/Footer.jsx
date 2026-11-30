import { useState } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext";
import BrandLogo from "./BrandLogo";

export default function Footer() {
  const { settings, footerLinks } = useSite();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const quickLinks = footerLinks.filter((l) => l.category === "quick" && l.enabled);
  const usefulLinks = footerLinks.filter((l) => l.category === "useful" && l.enabled);
  const socialLinks = footerLinks.filter((l) => l.category === "social" && l.enabled);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const renderLink = (item) =>
    item.url.startsWith("/") ? (
      <Link key={item._id} to={item.url} className="text-sm text-slate-300 hover:text-gold-400">
        {item.label}
      </Link>
    ) : (
      <a
        key={item._id}
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-slate-300 hover:text-gold-400"
      >
        {item.label}
      </a>
    );

  return (
    <footer className="bg-navy-950 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <BrandLogo siteName={settings.siteName} logoUrl={settings.logoUrl} lightText />
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            {settings.heroDescription}
          </p>
          {socialLinks.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {socialLinks.map(renderLink)}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gold-400">Quick Links</h3>
          <ul className="mt-4 space-y-2.5">
            {quickLinks.length > 0 ? (
              quickLinks.map((item) => <li key={item._id}>{renderLink(item)}</li>)
            ) : (
              <>
                <li><Link to="/" className="text-sm text-slate-300 hover:text-gold-400">Home</Link></li>
                <li><Link to="/books" className="text-sm text-slate-300 hover:text-gold-400">Books</Link></li>
                <li><Link to="/exams" className="text-sm text-slate-300 hover:text-gold-400">Exams</Link></li>
                <li><Link to="/quiz" className="text-sm text-slate-300 hover:text-gold-400">Quiz</Link></li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gold-400">Useful Links</h3>
          <ul className="mt-4 space-y-2.5">
            {usefulLinks.length > 0 ? (
              usefulLinks.map((item) => <li key={item._id}>{renderLink(item)}</li>)
            ) : (
              <>
                <li><Link to="/about" className="text-sm text-slate-300 hover:text-gold-400">About Us</Link></li>
                <li><Link to="/contact" className="text-sm text-slate-300 hover:text-gold-400">Contact</Link></li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gold-400">Newsletter</h3>
          <p className="mt-4 text-sm text-slate-300">
            Get notified when new textbooks and past papers are added.
          </p>
          <form onSubmit={handleSubscribe} className="mt-3 flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="w-full rounded-lg border border-white/15 bg-navy-900 px-3 py-2 text-sm text-white placeholder-slate-400 focus:border-gold-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-gold-500 px-4 py-2 text-sm font-bold text-navy-950 hover:bg-gold-400"
            >
              Join
            </button>
          </form>
          {subscribed && (
            <p className="mt-2 text-xs text-gold-400">Subscribed to updates.</p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-400">
        {settings.copyrightText}
      </div>
    </footer>
  );
}