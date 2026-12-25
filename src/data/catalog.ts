import ingredientsImg from '../assets/images/amulspray_rose_ingredients_1797957777292.jpg';
import milkshakeImg from '../assets/images/recipe_rose_milkshake_1797957777284.jpg';
import latteImg from '../assets/images/recipe_rose_latte_1797957777765.jpg';
import kulfiImg from '../assets/images/recipe_rose_kulfi_1797957778229.jpg';
import type {
  NutritionRow,
  ProductPack,
  StoryChapter,
} from '../utils/amulspray';

export const INGREDIENTS_IMAGE = ingredientsImg;

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'chapter-1',
    label: '01. First Pour',
    eyebrow: 'Enhanced Rose Formula',
    titlePrefix: 'The Refreshing Taste of',
    titleAccent: 'Real Roses.',
    body: 'Decades of Indian dairy craft paired with the cool, aromatic delicacy of Damask rose extract for a silky glass every morning.',
    startFrame: 90,
    endFrame: 109,
    jumpFrame: 96,
    align: 'left',
  },
  {
    id: 'chapter-2',
    label: '02. Cooperative Dairy',
    eyebrow: 'Collected Daily',
    titlePrefix: 'Nourishing',
    titleAccent: 'Every Home.',
    body: 'Sourced fresh each day from farmer-owned dairy cooperatives across Gujarat, spray-dried quickly to seal in natural creaminess.',
    startFrame: 110,
    endFrame: 129,
    jumpFrame: 118,
    align: 'right',
  },
  {
    id: 'chapter-3',
    label: '03. The Splash',
    eyebrow: 'Balanced Nutrition',
    titlePrefix: 'Creamy',
    titleAccent: 'Perfection.',
    body: 'Rich in milk protein, calcium, and vitamin D with zero artificial preservatives — dissolving smoothly in warm or chilled milk.',
    startFrame: 130,
    endFrame: 149,
    jumpFrame: 136,
    align: 'right',
  },
  {
    id: 'chapter-4',
    label: '04. Heritage Jar',
    eyebrow: 'Amul Legacy · Since 1946',
    titlePrefix: 'An Eternal',
    titleAccent: 'Bond.',
    body: 'Sealed inside a frosted glass jar with an airtight rose-metallic lid to protect aroma, freshness, and delicate floral notes.',
    startFrame: 150,
    endFrame: 166,
    jumpFrame: 162,
    align: 'left',
  },
];

export const PRODUCT_PACKS: ProductPack[] = [
  {
    id: 'jar-250g',
    name: 'Amulspray Rose Glass Jar',
    weightLabel: '250 g',
    servings: 10,
    basePriceInr: 220,
    description: 'Signature frosted glass jar with airtight rose-tint lid for your countertop.',
    frameNum: 135,
  },
  {
    id: 'tin-500g',
    name: 'Amulspray Rose Family Tin',
    weightLabel: '500 g',
    servings: 20,
    basePriceInr: 360,
    compareAtInr: 395,
    tag: 'Most Popular',
    description: 'Protective lined tin built for everyday morning cups and weekend treats.',
    frameNum: 135,
  },
  {
    id: 'twin-1kg',
    name: 'Amulspray Rose Twin Pack',
    weightLabel: '2 × 500 g',
    servings: 40,
    basePriceInr: 680,
    compareAtInr: 790,
    tag: 'Free Delivery',
    description: 'Two sealed 500 g tins to keep a spare fresh in the pantry.',
    frameNum: 135,
  },
  {
    id: 'refill-1kg',
    name: 'Amulspray Rose Refill Pouch',
    weightLabel: '1 kg',
    servings: 40,
    basePriceInr: 640,
    compareAtInr: 720,
    description: 'Resealable multi-layer barrier pouch designed to top up your glass jar.',
    frameNum: 135,
  },
];

export const BENEFIT_HIGHLIGHTS = [
  {
    number: '01',
    title: 'Real Damask Rose Extract',
    description:
      'Delicate floral aroma gently infused with spray-dried milk solids for a cooling, balanced cup without synthetic syrups.',
  },
  {
    number: '02',
    title: 'Farmer-Owned Fresh Milk',
    description:
      'Every batch begins with milk collected directly from cooperative village dairies and processed within hours of arrival.',
  },
  {
    number: '03',
    title: '47-Point Quality Screening',
    description:
      'Each production lot is tested for moisture balance, instant solubility, purity, and nutritional consistency before sealing.',
  },
  {
    number: '04',
    title: 'Calcium & Vitamin Support',
    description:
      'Balanced with milk protein, calcium, phosphorus, and key vitamins to support active household routines.',
  },
];

export const NUTRITION_ROWS: NutritionRow[] = [
  { nutrient: 'Energy', per100g: 450, unit: 'kcal', dailyValuePct100g: 23 },
  { nutrient: 'Protein', per100g: 22.0, unit: 'g', dailyValuePct100g: 44 },
  { nutrient: 'Carbohydrates', per100g: 50.0, unit: 'g', dailyValuePct100g: 18 },
  { nutrient: 'Total Fat', per100g: 18.0, unit: 'g', dailyValuePct100g: 28 },
  { nutrient: 'Calcium', per100g: 250, unit: 'mg', dailyValuePct100g: 25 },
  { nutrient: 'Phosphorus', per100g: 200, unit: 'mg', dailyValuePct100g: 20 },
  { nutrient: 'Vitamin A', per100g: 350, unit: 'mcg', dailyValuePct100g: 39 },
  { nutrient: 'Vitamin D', per100g: 7.5, unit: 'mcg', dailyValuePct100g: 50 },
];

export interface RecipeItem {
  id: string;
  title: string;
  subtitle: string;
  prepTime: string;
  servings: string;
  difficulty: string;
  image: string;
  imageAlt: string;
  ingredients: string[];
  steps: string[];
}

export const RECIPES: RecipeItem[] = [
  {
    id: 'rose-milkshake',
    title: 'Chilled Rose Milkshake',
    subtitle: 'Velvety afternoon refresher with crushed green pistachios.',
    prepTime: '5 min',
    servings: '2 glasses',
    difficulty: 'Easy',
    image: milkshakeImg,
    imageAlt: 'Tall ribbed glass of chilled rose milkshake topped with crushed pistachios and dried rose petals',
    ingredients: [
      '4 tbsp Amulspray Rose Nurture',
      '300 ml chilled whole milk',
      '1 tbsp toasted green pistachios, crushed',
      '4–5 ice cubes and dried rose petals for garnish',
    ],
    steps: [
      'Whisk Amulspray Rose Nurture with 60 ml warm milk until silky and lump-free.',
      'Pour into a blender with chilled milk and ice cubes; blend for 25 seconds until frothy.',
      'Serve immediately in tall glasses finished with crushed pistachios and rose petals.',
    ],
  },
  {
    id: 'iced-rose-latte',
    title: 'Layered Iced Rose Latte',
    subtitle: 'Soft floral milk marbled under a crisp shot of espresso.',
    prepTime: '4 min',
    servings: '1 tall glass',
    difficulty: 'Easy',
    image: latteImg,
    imageAlt: 'Layered iced rose latte in a clear tumbler glass with blush pink milk marbling into espresso',
    ingredients: [
      '2.5 tbsp Amulspray Rose Nurture',
      '160 ml cold milk or oat milk',
      '1 freshly pulled shot of espresso (30 ml), cooled slightly',
      '1 handful of clear ice cubes',
    ],
    steps: [
      'Dissolve Amulspray Rose Nurture in 30 ml warm water, then top up with cold milk.',
      'Fill a tall glass with ice cubes and pour in the chilled rose milk base.',
      'Slowly float the espresso over the back of a spoon to create clean marbled layers.',
    ],
  },
  {
    id: 'royal-rose-kulfi',
    title: 'Royal Rose Pistachio Kulfi',
    subtitle: 'Slow-chilled artisanal pops flecked with cardamom and nuts.',
    prepTime: '15 min + freeze',
    servings: '4 pops',
    difficulty: 'Classic',
    image: kulfiImg,
    imageAlt: 'Two creamy pale pink rose kulfi popsicles on a ceramic plate topped with slivered pistachios and rose petals',
    ingredients: [
      '6 tbsp Amulspray Rose Nurture',
      '400 ml full-cream milk',
      '2 tbsp slivered pistachios & 1/4 tsp ground cardamom',
      '1 tbsp raw honey or jaggery powder (optional)',
    ],
    steps: [
      'Simmer full-cream milk over low heat until slightly thickened, stirring gently.',
      'Remove from heat, whisk in Amulspray Rose Nurture, cardamom, and pistachios until smooth.',
      'Cool completely, pour into kulfi moulds, and freeze for at least 6 hours before unmoulding.',
    ],
  },
];
