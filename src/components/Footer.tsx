import { useState } from 'react';
import { validateEmail } from '../utils/amulspray';
import { BrandMark } from './BrandMark';

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'saved'>('idle');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setStatus('error');
      return;
    }
    setStatus('saved');
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="notice-strip">
          <p className="notice-title">Important Notice</p>
          <p className="notice-body">
            Mother&apos;s milk is best for your baby. Consult a qualified
            healthcare professional before using any infant milk substitute.
            Serving suggestions and recipes shown on this page are intended for
            older children and adults.
          </p>
        </div>

        <div className="footer-grid">
          <div className="footer-brand-col">
            <a href="#story" className="footer-wordmark">
              <BrandMark size={28} />
              <span>Amulspray Rose</span>
            </a>
            <p className="footer-desc">
              A floral tribute to Amul&apos;s trusted cooperative dairy heritage
              from Anand, Gujarat — empowering village farmers since 1946.
            </p>
          </div>

          <div className="footer-nav-col">
            <h3 className="footer-heading">Explore</h3>
            <ul className="footer-links">
              <li><a href="#story">Story</a></li>
              <li><a href="#benefits">Craft &amp; Purity</a></li>
              <li><a href="#nutrition">Nutrition Facts</a></li>
              <li><a href="#shop">Shop Packs</a></li>
              <li><a href="#recipes">Recipes</a></li>
            </ul>
          </div>

          <div className="footer-form-col">
            <h3 className="footer-heading">Seasonal notes</h3>
            <p className="footer-note">
              Occasional recipes and batch release announcements. No spam.
            </p>
            <form className="newsletter-form" onSubmit={handleSubscribe} noValidate>
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="you@example.com"
                className="newsletter-input"
              />
              <button type="submit" className="btn-primary newsletter-btn">
                Notify Me
              </button>
            </form>
            {status === 'error' && (
              <p className="field-error" role="alert">
                Enter a valid email address.
              </p>
            )}
            {status === 'saved' && (
              <p className="form-success" role="status">
                You are subscribed to seasonal notes.
              </p>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Amulspray Rose Nurture · Amul Concept Showcase.</p>
          <p>Amul Dairy Road, Anand, Gujarat 388001 · GCMMF Cooperative Legacy.</p>
        </div>
      </div>
    </footer>
  );
}
