import { db } from "./db";
import { categories } from "@shared/schema";

const initialCategories = [
  {
    name: "Concrete & Cement",
    slug: "concrete",
    description: "Concrete blocks, cement, ready-mix concrete, and related materials",
    icon: "building"
  },
  {
    name: "Timber & Wood",
    slug: "timber", 
    description: "Lumber, plywood, engineered wood, and wooden materials",
    icon: "package"
  },
  {
    name: "Steel & Metal",
    slug: "steel",
    description: "Steel beams, metal sheets, rebar, and metal fabrication materials", 
    icon: "shield"
  },
  {
    name: "Bricks & Masonry",
    slug: "bricks",
    description: "Bricks, blocks, stone, and masonry materials",
    icon: "building"
  },
  {
    name: "Roofing Materials",
    slug: "roofing", 
    description: "Tiles, shingles, metal roofing, and waterproofing materials",
    icon: "home"
  },
  {
    name: "Insulation",
    slug: "insulation",
    description: "Thermal and acoustic insulation materials",
    icon: "home"  
  },
  {
    name: "Other Materials",
    slug: "other",
    description: "Miscellaneous construction materials and supplies",
    icon: "sparkles"
  }
];

async function seedCategories() {
  try {
    console.log("Seeding categories...");
    
    for (const category of initialCategories) {
      await db.insert(categories).values(category).onConflictDoNothing();
    }
    
    console.log("Categories seeded successfully!");
  } catch (error) {
    console.error("Error seeding categories:", error);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedCategories().then(() => process.exit(0));
}

export { seedCategories };