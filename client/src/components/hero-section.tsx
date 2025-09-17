import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function HeroSection() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocationInput] = useState("");

  const { data: stats } = useQuery({
    queryKey: ['/api/stats'],
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('searchQuery', searchQuery);
    if (location) params.set('location', location);
    setLocation(`/search?${params.toString()}`);
  };

  return (
    <section className="bg-gradient-to-b from-muted/50 to-background py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Transform Construction Waste into{" "}
            <span className="text-primary">Valuable Resources</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Connect with contractors, builders, and homeowners to buy, sell, or exchange surplus construction materials. Reduce waste, save money, and build sustainably.
          </p>
          
          {/* Search Bar */}
          <div className="max-w-4xl mx-auto mb-12">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 p-4 bg-card rounded-lg shadow-lg border border-border">
              <div className="flex-1">
                <Input 
                  type="text" 
                  placeholder="Search materials (e.g., brick, timber, concrete...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                  data-testid="input-search-materials"
                />
              </div>
              <div className="flex-1">
                <Input 
                  type="text" 
                  placeholder="Location (city, zip code)"
                  value={location}
                  onChange={(e) => setLocationInput(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                  data-testid="input-search-location"
                />
              </div>
              <Button 
                type="submit"
                className="px-8 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors font-medium whitespace-nowrap"
                data-testid="button-search"
              >
                <Search className="w-5 h-5 inline-block mr-2" />
                Search
              </Button>
            </form>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2" data-testid="text-total-listings">
                {stats?.totalListings?.toLocaleString() || '2,547'}
              </div>
              <div className="text-muted-foreground">Active Listings</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-accent mb-2" data-testid="text-materials-exchanged">
                {stats?.materialsExchanged?.toLocaleString() || '18,392'}
              </div>
              <div className="text-muted-foreground">Materials Exchanged</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-secondary mb-2" data-testid="text-registered-users">
                {stats?.registeredUsers?.toLocaleString() || '1,234'}
              </div>
              <div className="text-muted-foreground">Registered Users</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
