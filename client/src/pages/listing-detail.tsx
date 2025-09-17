import { useEffect } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  MapPin, 
  Calendar, 
  Eye, 
  MessageCircle, 
  Package,
  Truck,
  DollarSign,
  User
} from "lucide-react";
import type { ListingWithDetails } from "@shared/schema";

export default function ListingDetail() {
  const { slug } = useParams<{ slug: string }>();

  const { data: listing, isLoading, error } = useQuery({
    queryKey: ['/api/listings/slug', slug],
    enabled: !!slug,
  });

  useEffect(() => {
    if (listing) {
      document.title = `${listing.title} - WasteConnect`;
      
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', `${listing.description.substring(0, 160)}...`);
      }
    }
  }, [listing]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">Loading listing details...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Listing Not Found</h1>
            <p className="text-muted-foreground">The listing you're looking for doesn't exist or has been removed.</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const listingData = listing as ListingWithDetails;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Image Gallery */}
            <div className="mb-8">
              {listingData.photos && listingData.photos.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  <img
                    src={listingData.photos[0]}
                    alt={listingData.title}
                    className="w-full h-96 object-cover rounded-lg"
                    data-testid="img-main-photo"
                  />
                  {listingData.photos.length > 1 && (
                    <div className="grid grid-cols-4 gap-4">
                      {listingData.photos.slice(1, 5).map((photo, index) => (
                        <img
                          key={index}
                          src={photo}
                          alt={`${listingData.title} ${index + 2}`}
                          className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                          data-testid={`img-photo-${index + 2}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-96 bg-muted rounded-lg flex items-center justify-center">
                  <Package className="w-16 h-16 text-muted-foreground" />
                </div>
              )}
            </div>

            {/* Listing Details */}
            <div className="space-y-6">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-title">
                      {listingData.title}
                    </h1>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Posted {new Date(listingData.createdAt!).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {listingData.viewCount || 0} views
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {listingData.isFree ? (
                      <Badge className="bg-accent text-accent-foreground text-lg px-3 py-1">
                        Free
                      </Badge>
                    ) : (
                      <div className="text-2xl font-bold text-foreground" data-testid="text-price">
                        ${listingData.price}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  <Badge variant="secondary" data-testid="badge-category">
                    {listingData.category.name}
                  </Badge>
                  <Badge variant="outline" data-testid="badge-condition">
                    {listingData.condition}
                  </Badge>
                  {listingData.quantity && (
                    <Badge variant="outline" data-testid="badge-quantity">
                      {listingData.quantity}
                    </Badge>
                  )}
                </div>
              </div>

              <Separator />

              <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">Description</h2>
                <p className="text-foreground leading-relaxed" data-testid="text-description">
                  {listingData.description}
                </p>
              </div>

              <Separator />

              <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Condition:</span>
                    <span className="text-sm font-medium text-foreground">{listingData.condition}</span>
                  </div>
                  {listingData.quantity && (
                    <div className="flex items-center gap-2">
                      <Package className="w-5 h-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Quantity:</span>
                      <span className="text-sm font-medium text-foreground">{listingData.quantity}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Location:</span>
                    <span className="text-sm font-medium text-foreground">{listingData.location}</span>
                  </div>
                  {listingData.availableForPickup && (
                    <div className="flex items-center gap-2">
                      <Package className="w-5 h-5 text-accent" />
                      <span className="text-sm text-accent">Available for pickup</span>
                    </div>
                  )}
                  {listingData.deliveryAvailable && (
                    <div className="flex items-center gap-2">
                      <Truck className="w-5 h-5 text-accent" />
                      <span className="text-sm text-accent">Delivery available</span>
                    </div>
                  )}
                  {listingData.negotiable && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-accent" />
                      <span className="text-sm text-accent">Price negotiable</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardContent className="p-6">
                {/* Seller Info */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Listed by</h3>
                  <div className="flex items-center gap-3">
                    {listingData.user.profileImageUrl ? (
                      <img
                        src={listingData.user.profileImageUrl}
                        alt={listingData.user.firstName || 'User'}
                        className="w-12 h-12 rounded-full object-cover"
                        data-testid="img-seller-avatar"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-primary-foreground" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-foreground" data-testid="text-seller-name">
                        {listingData.user.firstName || 'Anonymous'} {listingData.user.lastName || ''}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Member since {new Date(listingData.user.createdAt!).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                <Separator className="mb-6" />

                {/* Contact Actions */}
                <div className="space-y-3">
                  <Button 
                    className="w-full" 
                    size="lg"
                    data-testid="button-contact-seller"
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Contact Seller
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    data-testid="button-save-listing"
                  >
                    Save to Watchlist
                  </Button>
                </div>

                <Separator className="my-6" />

                {/* Safety Notice */}
                <div className="bg-muted rounded-lg p-4">
                  <h4 className="font-medium text-foreground mb-2">Safety Tips</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Inspect materials before pickup</li>
                    <li>• Meet in public places when possible</li>
                    <li>• Verify material quality and quantity</li>
                    <li>• Use secure payment methods</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
