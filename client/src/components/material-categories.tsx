import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Package, Building, Shield, Wrench, Home, Sparkles } from "lucide-react";
import type { Category } from "@shared/schema";

const categoryIcons: Record<string, React.ComponentType<any>> = {
  concrete: Building,
  timber: Package,
  steel: Shield,
  bricks: Building,
  roofing: Home,
  insulation: Home,
  other: Sparkles,
};

export default function MaterialCategories() {
  const [, setLocation] = useLocation();
  
  const { data: categories, isLoading } = useQuery({
    queryKey: ['/api/categories'],
  });

  const handleCategoryClick = (categoryId: string) => {
    setLocation(`/search?categoryId=${categoryId}`);
  };

  // Fallback categories if API fails
  const fallbackCategories = [
    { id: '1', name: 'Concrete', slug: 'concrete', listingCount: 247 },
    { id: '2', name: 'Timber', slug: 'timber', listingCount: 189 },
    { id: '3', name: 'Steel', slug: 'steel', listingCount: 156 },
    { id: '4', name: 'Bricks', slug: 'bricks', listingCount: 312 },
    { id: '5', name: 'Roofing', slug: 'roofing', listingCount: 94 },
    { id: '6', name: 'Other', slug: 'other', listingCount: 178 },
  ];

  const categoriesToDisplay = categories || fallbackCategories;

  return (
    <section className="py-16 bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">Browse by Material Category</h2>
          <p className="text-muted-foreground">Find specific construction materials quickly</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted rounded-lg h-32 mb-4"></div>
                <div className="bg-muted rounded h-4 mb-2"></div>
                <div className="bg-muted rounded h-3 w-3/4 mx-auto"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {categoriesToDisplay.map((category: Category | any) => {
              const IconComponent = categoryIcons[category.slug] || Wrench;
              
              return (
                <Button
                  key={category.id}
                  variant="ghost"
                  className="group flex flex-col items-center p-6 bg-background rounded-lg border border-border hover:border-primary/50 hover:shadow-md transition-all h-auto"
                  onClick={() => handleCategoryClick(category.id)}
                  data-testid={`button-category-${category.slug}`}
                >
                  <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/10">
                    <IconComponent className="w-6 h-6 text-muted-foreground group-hover:text-primary" />
                  </div>
                  <h3 className="font-medium text-foreground text-center">{category.name}</h3>
                  <p className="text-sm text-muted-foreground text-center mt-1">
                    {category.listingCount || 0} listings
                  </p>
                </Button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
