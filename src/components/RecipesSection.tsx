import { useState } from 'react';
import { PRODUCT_PACKS, RECIPES } from '../data/catalog';
import type { ProductPack } from '../utils/amulspray';

interface RecipesSectionProps {
  onQuickAddPack: (pack: ProductPack) => void;
}

export function RecipesSection({ onQuickAddPack }: RecipesSectionProps) {
  const [activeId, setActiveId] = useState<string>(RECIPES[0].id);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeRecipe =
    RECIPES.find((item) => item.id === activeId) ?? RECIPES[0];
  const recommendedPack = PRODUCT_PACKS[1]; // 500 g Family Tin

  return (
    <section id="recipes" className="section-surface">
      <div className="container">
        <div className="recipes-header">
          <div>
            <p className="section-kicker">Kitchen Journal</p>
            <h2 className="section-title">
              Three ways to pour <em>real rose.</em>
            </h2>
          </div>

          <div
            className="segmented-light"
            role="tablist"
            aria-label="Choose a recipe"
          >
            {RECIPES.map((recipe) => (
              <button
                key={recipe.id}
                type="button"
                role="tab"
                aria-selected={recipe.id === activeRecipe.id}
                className={`seg-btn-light ${
                  recipe.id === activeRecipe.id ? 'is-active' : ''
                }`}
                onClick={() => setActiveId(recipe.id)}
              >
                {recipe.title.replace(/^(Chilled|Layered|Royal) /, '')}
              </button>
            ))}
          </div>
        </div>

        <div className="recipe-layout">
          <div className="recipe-photo-wrap" data-cursor-parallax="-18">
            {!failedImages[activeRecipe.id] ? (
              <img
                key={activeRecipe.id}
                src={activeRecipe.image}
                alt={activeRecipe.imageAlt}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({
                    ...prev,
                    [activeRecipe.id]: true,
                  }))
                }
                className="recipe-img"
              />
            ) : (
              <div className="media-fallback">
                <span>{activeRecipe.title}</span>
              </div>
            )}
          </div>

          <div className="recipe-details" data-cursor-parallax="10">
            <p className="recipe-meta">
              <span>{activeRecipe.prepTime}</span>
              <span aria-hidden="true">·</span>
              <span>{activeRecipe.servings}</span>
              <span aria-hidden="true">·</span>
              <span>{activeRecipe.difficulty}</span>
            </p>
            <h3 className="recipe-title">{activeRecipe.title}</h3>
            <p className="recipe-sub">{activeRecipe.subtitle}</p>

            <div className="recipe-columns">
              <div>
                <h4 className="recipe-col-heading">Ingredients</h4>
                <ul className="recipe-list">
                  {activeRecipe.ingredients.map((ing) => (
                    <li key={ing}>{ing}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="recipe-col-heading">Method</h4>
                <ol className="recipe-steps">
                  {activeRecipe.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="recipe-action-row">
              <button
                type="button"
                className="btn-primary"
                onClick={() => onQuickAddPack(recommendedPack)}
              >
                Add {recommendedPack.weightLabel} Tin to Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
