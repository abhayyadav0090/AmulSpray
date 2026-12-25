import { getFrameUrl } from '../utils/amulspray';

interface HeroShowcaseProps {
  onShopClick: () => void;
}

export function HeroShowcase({ onShopClick }: HeroShowcaseProps) {
  return (
    <section id="story" className="hero-editorial">
      <div className="container hero-grid">
        <div className="hero-copy" data-cursor-parallax="-14">
          <p className="hero-origin">Amul Cooperative Heritage · Anand, Gujarat</p>
          <h1 className="hero-title">
            Pure cooperative milk, infused with real Damask rose.
          </h1>
          <p className="hero-lead">
            Spray-dried dairy collected daily from Gujarat&apos;s village
            cooperatives and blended with delicate rose extract—dissolving
            instantly in warm or chilled milk with zero artificial preservatives.
          </p>

          <div className="hero-actions">
            <button type="button" className="btn-primary" onClick={onShopClick}>
              Choose Your Pack
            </button>
            <a href="#nutrition" className="btn-link-editorial">
              View Nutrition Facts →
            </a>
          </div>

          <dl className="hero-facts">
            <div>
              <dt>Protein</dt>
              <dd className="mono-num">22 g / 100 g</dd>
            </div>
            <div>
              <dt>Energy</dt>
              <dd className="mono-num">450 kcal</dd>
            </div>
            <div>
              <dt>Origin</dt>
              <dd>Anand, Gujarat</dd>
            </div>
          </dl>
        </div>

        <div className="hero-stage" data-cursor-parallax="22">
          <div className="hero-media-frame">
            <img
              src={getFrameUrl(135)}
              alt="Fresh milk splash crowning a frosted glass Amulspray Rose jar against a soft blush backdrop"
              className="hero-media-img"
            />
          </div>
          <div className="hero-float-note" data-cursor-parallax="-26">
            <span className="hero-float-label">Morning Batch</span>
            <span className="hero-float-val">Zero preservatives · Instant dissolve</span>
          </div>
        </div>
      </div>
    </section>
  );
}
