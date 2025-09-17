import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Navigation from "@/components/navigation";
import SearchFilters from "@/components/search-filters";
import ListingCard from "@/components/listing-card";
import Footer from "@/components/footer";
import { ListingMap } from "@/components/map/listing-map";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LayoutGrid, List, MapIcon } from "lucide-react";
import type { ListingWithDetails } from "@shared/schema";

interface SearchParams {
  categoryId?: string;
  location?: string;
  searchQuery?: string;
  minPrice?: string;
  maxPrice?: string;
  condition?: string;
  isFree?: string;
  latitude?: string;
  longitude?: string;
  radius?: string;
  page?: string;
  limit?: string;
}

export default function Search() {
  const [location] = useLocation();
  const [searchParams, setSearchParams] = useState<SearchParams>({});
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [selectedListingId, setSelectedListingId] = useState<string>();
  const [currentPage, setCurrentPage] = useState(1);

  // Parse URL search params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const newSearchParams: SearchParams = {};
    
    params.forEach((value, key) => {
      newSearchParams[key as keyof SearchParams] = value;
    });
    
    setSearchParams(newSearchParams);
    setCurrentPage(parseInt(newSearchParams.page || '1'));
  }, [location]);

  useEffect(() => {
    document.title = "Search Materials - WasteConnect";
  }, []);

  // Construct query string from search params
  const queryString = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    if (value) queryString.set(key, value);
  });
  
  const apiUrl = `/api/listings${queryString.toString() ? `?${queryString.toString()}` : ''}`;

  const { data, isLoading, error } = useQuery({
    queryKey: [apiUrl],
    enabled: true,
  });

  const handleFilterChange = (newFilters: Partial<SearchParams>) => {
    const updatedParams = { ...searchParams, ...newFilters, page: '1' };
    setSearchParams(updatedParams);
    setCurrentPage(1);
    
    // Update URL
    const params = new URLSearchParams();
    Object.entries(updatedParams).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    window.history.pushState({}, '', `${window.location.pathname}?${params.toString()}`);
  };

  const handlePageChange = (page: number) => {
    const updatedParams = { ...searchParams, page: page.toString() };
    setSearchParams(updatedParams);
    setCurrentPage(page);
    
    // Update URL
    const params = new URLSearchParams();
    Object.entries(updatedParams).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    window.history.pushState({}, '', `${window.location.pathname}?${params.toString()}`);
  };

  const listings = data?.listings || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / parseInt(searchParams.limit || '20'));

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-destructive mb-4">Error Loading Search Results</h1>
            <p className="text-muted-foreground">Please try again later.</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-80 flex-shrink-0">
            <SearchFilters
              searchParams={searchParams}
              onFilterChange={handleFilterChange}
            />
          </div>

          {/* Search Results */}
          <div className="flex-1">
            {/* Search Results Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Search Results</h2>
                <p className="text-muted-foreground">
                  {isLoading ? "Loading..." : `Found ${total} materials matching your criteria`}
                </p>
              </div>
              <div className="flex items-center gap-4 mt-4 sm:mt-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Sort by:</span>
                  <Select defaultValue="newest">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Most Recent</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="distance">Distance: Nearest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex border border-border rounded-md">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="rounded-r-none border-r-0"
                    data-testid="button-grid-view"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="rounded-none border-r-0"
                    data-testid="button-list-view"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'map' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('map')}
                    className="rounded-l-none"
                    data-testid="button-map-view"
                  >
                    <MapIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-muted rounded-lg h-48 mb-4"></div>
                    <div className="bg-muted rounded h-4 mb-2"></div>
                    <div className="bg-muted rounded h-4 w-3/4"></div>
                  </div>
                ))}
              </div>
            )}

            {/* Map View */}
            {!isLoading && viewMode === 'map' && (
              <div className="space-y-6">
                <ListingMap
                  listings={listings}
                  selectedListingId={selectedListingId}
                  onListingSelect={(listing) => setSelectedListingId(listing.id)}
                  height="600px"
                  className="w-full"
                />
                
                {/* Selected listing details */}
                {selectedListingId && (
                  <div className="border-t border-border pt-6">
                    <h3 className="text-lg font-semibold mb-4">Selected Listing</h3>
                    {(() => {
                      const selectedListing = listings.find((l: ListingWithDetails) => l.id === selectedListingId);
                      return selectedListing ? (
                        <ListingCard 
                          listing={selectedListing}
                          layout="list"
                          data-testid={`card-selected-listing-${selectedListing.id}`}
                        />
                      ) : null;
                    })()}
                  </div>
                )}
              </div>
            )}

            {/* Search Results Grid/List */}
            {!isLoading && viewMode !== 'map' && listings.length > 0 && (
              <div className={`grid gap-6 mb-8 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 md:grid-cols-2' 
                  : 'grid-cols-1'
              }`}>
                {listings.map((listing: ListingWithDetails) => (
                  <ListingCard 
                    key={listing.id} 
                    listing={listing} 
                    layout={viewMode}
                    data-testid={`card-listing-${listing.id}`}
                  />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && listings.length === 0 && (
              <div className="text-center py-12">
                <h3 className="text-lg font-semibold text-foreground mb-2">No materials found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search criteria or clearing some filters.
                </p>
                <Button 
                  onClick={() => handleFilterChange({})}
                  data-testid="button-clear-filters"
                >
                  Clear All Filters
                </Button>
              </div>
            )}

            {/* Pagination - hidden in map view */}
            {!isLoading && viewMode !== 'map' && totalPages > 1 && (
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * 20) + 1}-{Math.min(currentPage * 20, total)} of {total} results
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    data-testid="button-previous-page"
                  >
                    Previous
                  </Button>
                  
                  {/* Page numbers */}
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    const pageNum = currentPage - 2 + i;
                    if (pageNum < 1 || pageNum > totalPages) return null;
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={pageNum === currentPage ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                        data-testid={`button-page-${pageNum}`}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    data-testid="button-next-page"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
