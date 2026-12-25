import { useState } from 'react';
import { NUTRITION_ROWS } from '../data/catalog';
import {
  PER_SERVING_GRAMS,
  PER_SERVING_RATIO,
  scaleNutritionValue,
  type NutritionViewMode,
} from '../utils/amulspray';

interface NutritionSectionProps {
  onShopClick: () => void;
}

export function NutritionSection({ onShopClick }: NutritionSectionProps) {
  const [mode, setMode] = useState<NutritionViewMode>('per100g');

  const proteinVal = scaleNutritionValue(NUTRITION_ROWS[1].per100g, mode);
  const calciumVal = scaleNutritionValue(NUTRITION_ROWS[4].per100g, mode);
  const energyVal = scaleNutritionValue(NUTRITION_ROWS[0].per100g, mode);

  const headlineStats =
    mode === 'per100g'
      ? [
          { value: `${proteinVal}g`, label: 'Milk protein per 100 g' },
          { value: `${calciumVal}mg`, label: 'Bone-supporting calcium' },
          { value: `${energyVal}`, label: 'kcal per 100 g powder' },
        ]
      : [
          { value: `${proteinVal}g`, label: `Milk protein per ${PER_SERVING_GRAMS} g scoop` },
          { value: `${calciumVal}mg`, label: `Calcium per ${PER_SERVING_GRAMS} g scoop` },
          { value: `${energyVal}`, label: `kcal per ${PER_SERVING_GRAMS} g serving` },
        ];

  return (
    <section id="nutrition" className="section-dark">
      <div className="container">
        <div className="nutrition-top">
          <div>
            <p className="section-kicker kicker-light">Nutritional Profile</p>
            <h2 className="section-title title-light">
              Balanced nourishment, <em>measured clearly.</em>
            </h2>
          </div>

          <div
            className="segmented-dark"
            role="tablist"
            aria-label="Nutrition serving view"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'per100g'}
              className={`seg-btn-dark ${mode === 'per100g' ? 'is-active' : ''}`}
              onClick={() => setMode('per100g')}
            >
              Per 100 g
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'perServing'}
              className={`seg-btn-dark ${mode === 'perServing' ? 'is-active' : ''}`}
              onClick={() => setMode('perServing')}
            >
              Per Serving (25 g)
            </button>
          </div>
        </div>

        <div className="stats-strip">
          {headlineStats.map((stat) => (
            <div key={stat.label} className="stat-block">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="nutrition-table-wrap">
          <table className="nutrition-table">
            <thead>
              <tr>
                <th scope="col">Nutrient</th>
                <th scope="col" className="num-col">
                  Amount ({mode === 'per100g' ? 'per 100 g' : 'per 25 g'})
                </th>
                <th scope="col" className="bar-col">
                  Approx. Daily Value
                </th>
              </tr>
            </thead>
            <tbody>
              {NUTRITION_ROWS.map((row) => {
                const value = scaleNutritionValue(row.per100g, mode);
                const dv = row.dailyValuePct100g
                  ? Math.round(
                      mode === 'per100g'
                        ? row.dailyValuePct100g
                        : row.dailyValuePct100g * PER_SERVING_RATIO
                    )
                  : null;
                return (
                  <tr key={row.nutrient}>
                    <td>{row.nutrient}</td>
                    <td className="num-col mono-num">
                      {value} {row.unit}
                    </td>
                    <td className="bar-col">
                      {dv !== null && (
                        <div className="dv-meter">
                          <div className="dv-track" aria-hidden="true">
                            <div
                              className="dv-fill"
                              style={{ width: `${Math.min(100, dv)}%` }}
                            />
                          </div>
                          <span className="dv-pct mono-num">{dv}%</span>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="nutrition-footer">
          <p className="nutrition-note">
            Percent daily values are approximate benchmarks for a standard 2,000
            kcal adult diet.
          </p>
          <button type="button" className="btn-light" onClick={onShopClick}>
            Explore Pack Sizes
          </button>
        </div>
      </div>
    </section>
  );
}
