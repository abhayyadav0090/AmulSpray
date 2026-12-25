import { useState } from 'react';
import { BENEFIT_HIGHLIGHTS, INGREDIENTS_IMAGE } from '../data/catalog';

export function ScienceSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="benefits" className="section-surface">
      <div className="container">
        <div className="section-head">
          <p className="section-kicker">Craft &amp; Purity</p>
          <h2 className="section-title">
            Spray-dried cooperative milk meets real Damask rose.
          </h2>
          <p className="section-lead">
            Amulspray Rose Nurture pairs spray-dried cooperative dairy with
            natural Damask rose aroma—smoothly dissolving in warm or chilled
            milk without artificial preservatives.
          </p>
        </div>

        <div className="science-split">
          <div className="science-media-card" data-cursor-parallax="-18">
            {!imgError ? (
              <img
                src={INGREDIENTS_IMAGE}
                alt="Fresh pink Damask rose petals, chilled glass carafe of milk, and fine milk powder on pale blush travertine stone"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="science-img"
              />
            ) : (
              <div className="media-fallback">
                <span>Damask Rose &amp; Cooperative Dairy</span>
              </div>
            )}
            <div className="science-media-caption">
              <span>Damask rose petals</span>
              <span aria-hidden="true">·</span>
              <span>Spray-dried whole milk</span>
              <span aria-hidden="true">·</span>
              <span>Zero artificial preservatives</span>
            </div>
          </div>

          <div className="benefits-list" data-cursor-parallax="10">
            {BENEFIT_HIGHLIGHTS.map((item) => (
              <article key={item.number} className="benefit-row">
                <span className="benefit-num">{item.number}</span>
                <div className="benefit-content">
                  <h3 className="benefit-title">{item.title}</h3>
                  <p className="benefit-desc">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
