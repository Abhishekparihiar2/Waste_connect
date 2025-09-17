import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import ListingCard from "./listing-card";
import type { ListingWithDetails } from "@shared/schema";

export default function MaterialListings() {
  const { data, isLoading } = useQuery({
    queryKey: ['/api/listings', { limit: '6' }],
  });

  const listings = data?.listings || [];

  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-4">Recent Material Listings</h2>
            <p className="text-muted-foreground">Fresh materials just listed by our community</p>
          </div>
          <Link href="/search">
            <Button variant="outline" className="hidden md:inline-flex items-center" data-testid="button-view-all-listings">
              View All Listings
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted rounded-lg h-48 mb-4"></div>
                <div className="bg-muted rounded h-4 mb-2"></div>
                <div className="bg-muted rounded h-4 w-3/4 mb-2"></div>
                <div className="bg-muted rounded h-3 w-1/2"></div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold text-foreground mb-2">No listings available</h3>
            <p className="text-muted-foreground">Be the first to list materials in your area!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {listings.map((listing: ListingWithDetails) => (
              <ListingCard 
                key={listing.id} 
                listing={listing}
                data-testid={`card-recent-listing-${listing.id}`}
              />
            ))}
          </div>
        )}

        {/* Mobile View All Button */}
        <div className="mt-8 text-center md:hidden">
          <Link href="/search">
            <Button variant="outline" className="inline-flex items-center" data-testid="mobile-button-view-all-listings">
              View All Listings
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
