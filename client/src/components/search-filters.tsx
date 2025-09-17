import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { LocationSearch } from "@/components/map/location-search";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { Category } from "@shared/schema";

interface SearchFiltersProps {
  searchParams: any;
  onFilterChange: (filters: any) => void;
}

interface FilterSectionProps {
  title: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function FilterSection({ title, isExpanded, onToggle, children }: FilterSectionProps) {
  return (
    <div className="mb-6">
      <Button
        variant="ghost"
        className="w-full flex items-center justify-between py-3 text-sm font-medium text-foreground border-b border-border hover:bg-transparent"
        onClick={onToggle}
        data-testid={`button-toggle-${title.toLowerCase().replace(/\s+/g, '-')}`}
      >
        {title}
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </Button>
      <div className={`filter-section ${isExpanded ? 'expanded' : ''} mt-4`}>
        {children}
      </div>
    </div>
  );
}

export default function SearchFilters({ searchParams, onFilterChange }: SearchFiltersProps) {
  const [expandedSections, setExpandedSections] = useState({
    location: true,
    category: true,
    price: true,
    condition: true,
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleLocationChange = (location: string) => {
    onFilterChange({ 
      location: location || undefined,
      latitude: undefined,
      longitude: undefined 
    });
  };

  const handleLocationSelect = (locationData: { lat: number; lng: number; address: string }) => {
    onFilterChange({ 
      location: locationData.address,
      latitude: locationData.lat.toString(),
      longitude: locationData.lng.toString()
    });
  };

  const handleDistanceChange = (radius: string) => {
    onFilterChange({ radius });
  };

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const currentCategories = searchParams.categoryId ? [searchParams.categoryId] : [];
    let newCategories;
    
    if (checked) {
      newCategories = [...currentCategories, categoryId];
    } else {
      newCategories = currentCategories.filter((id: string) => id !== categoryId);
    }
    
    onFilterChange({ 
      categoryId: newCategories.length > 0 ? newCategories[0] : undefined 
    });
  };

  const handlePriceChange = (field: 'minPrice' | 'maxPrice', value: string) => {
    onFilterChange({ [field]: value || undefined });
  };

  const handleFreeChange = (checked: boolean) => {
    onFilterChange({ isFree: checked ? 'true' : undefined });
  };

  const handleConditionChange = (condition: string, checked: boolean) => {
    const currentConditions = searchParams.condition ? [searchParams.condition] : [];
    let newConditions;
    
    if (checked) {
      newConditions = [...currentConditions, condition];
    } else {
      newConditions = currentConditions.filter((c: string) => c !== condition);
    }
    
    onFilterChange({ 
      condition: newConditions.length > 0 ? newConditions[0] : undefined 
    });
  };

  const clearAllFilters = () => {
    onFilterChange({
      location: undefined,
      latitude: undefined,
      longitude: undefined,
      radius: undefined,
      categoryId: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      condition: undefined,
      isFree: undefined,
      searchQuery: undefined,
    });
  };

  const conditionOptions = [
    { value: 'new', label: 'New', count: 423 },
    { value: 'like-new', label: 'Like New', count: 287 },
    { value: 'good', label: 'Used - Good', count: 156 },
    { value: 'reclaimed', label: 'Reclaimed', count: 94 },
  ];

  return (
    <div className="bg-card rounded-lg border border-border p-6 sticky top-24">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground">Filters</h3>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={clearAllFilters}
          className="text-sm text-primary hover:text-primary/80"
          data-testid="button-clear-all-filters"
        >
          Clear All
        </Button>
      </div>

      {/* Location Filter */}
      <FilterSection
        title="Location"
        isExpanded={expandedSections.location}
        onToggle={() => toggleSection('location')}
      >
        <div className="space-y-3">
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Search by location
            </Label>
            <LocationSearch
              onLocationSelect={handleLocationSelect}
              placeholder="Search for city, zip code, or address..."
              className="w-full"
            />
            {searchParams.location && (
              <p className="text-xs text-muted-foreground mt-1">
                Searching near: {searchParams.location}
              </p>
            )}
          </div>
          
          {searchParams.latitude && searchParams.longitude && (
            <div>
              <Label className="text-sm font-medium mb-2 block">Search radius</Label>
              <RadioGroup
                value={searchParams.radius || '25'}
                onValueChange={handleDistanceChange}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="5" id="radius-5" data-testid="radio-radius-5" />
                  <Label htmlFor="radius-5" className="text-sm text-muted-foreground">
                    Within 5 miles
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="25" id="radius-25" data-testid="radio-radius-25" />
                  <Label htmlFor="radius-25" className="text-sm text-muted-foreground">
                    Within 25 miles
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="50" id="radius-50" data-testid="radio-radius-50" />
                  <Label htmlFor="radius-50" className="text-sm text-muted-foreground">
                    Within 50 miles
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="100" id="radius-100" data-testid="radio-radius-100" />
                  <Label htmlFor="radius-100" className="text-sm text-muted-foreground">
                    Within 100 miles
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}
        </div>
      </FilterSection>

      {/* Material Category Filter */}
      <FilterSection
        title="Material Category"
        isExpanded={expandedSections.category}
        onToggle={() => toggleSection('category')}
      >
        <div className="space-y-2">
          {(categories || []).map((category: Category) => (
            <div key={category.id} className="flex items-center space-x-2">
              <Checkbox
                id={`category-${category.id}`}
                checked={searchParams.categoryId === category.id}
                onCheckedChange={(checked) => handleCategoryChange(category.id, checked as boolean)}
                data-testid={`checkbox-category-${category.slug}`}
              />
              <Label 
                htmlFor={`category-${category.id}`}
                className="text-sm text-muted-foreground cursor-pointer"
              >
                {category.name}
              </Label>
            </div>
          ))}
        </div>
      </FilterSection>

      {/* Price Range Filter */}
      <FilterSection
        title="Price Range"
        isExpanded={expandedSections.price}
        onToggle={() => toggleSection('price')}
      >
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="flex-1">
              <Label htmlFor="min-price" className="text-sm font-medium">
                Min Price
              </Label>
              <Input
                id="min-price"
                type="number"
                placeholder="0"
                value={searchParams.minPrice || ''}
                onChange={(e) => handlePriceChange('minPrice', e.target.value)}
                className="mt-1"
                data-testid="input-min-price"
              />
            </div>
            <div className="flex-1">
              <Label htmlFor="max-price" className="text-sm font-medium">
                Max Price
              </Label>
              <Input
                id="max-price"
                type="number"
                placeholder="1000"
                value={searchParams.maxPrice || ''}
                onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
                className="mt-1"
                data-testid="input-max-price"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="free-materials"
              checked={searchParams.isFree === 'true'}
              onCheckedChange={handleFreeChange}
              data-testid="checkbox-free-materials"
            />
            <Label htmlFor="free-materials" className="text-sm text-muted-foreground">
              Free materials only
            </Label>
          </div>
        </div>
      </FilterSection>

      {/* Condition Filter */}
      <FilterSection
        title="Condition"
        isExpanded={expandedSections.condition}
        onToggle={() => toggleSection('condition')}
      >
        <div className="space-y-2">
          {conditionOptions.map((option) => (
            <div key={option.value} className="flex items-center space-x-2">
              <Checkbox
                id={`condition-${option.value}`}
                checked={searchParams.condition === option.value}
                onCheckedChange={(checked) => handleConditionChange(option.value, checked as boolean)}
                data-testid={`checkbox-condition-${option.value}`}
              />
              <Label 
                htmlFor={`condition-${option.value}`}
                className="text-sm text-muted-foreground cursor-pointer"
              >
                {option.label} ({option.count})
              </Label>
            </div>
          ))}
        </div>
      </FilterSection>
    </div>
  );
}
