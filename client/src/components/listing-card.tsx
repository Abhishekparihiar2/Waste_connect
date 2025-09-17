import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, MessageCircle, Calendar, Heart, Package } from "lucide-react";
import type { ListingWithDetails } from "@shared/schema";

interface ListingCardProps {
  listing: ListingWithDetails;
  layout?: 'grid' | 'list';
  'data-testid'?: string;
}

export default function ListingCard({ 
  listing, 
  layout = 'grid',
  'data-testid': testId 
}: ListingCardProps) {
  const formatDate = (date: string | Date) => {
    const now = new Date();
    const listingDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - listingDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} week${Math.ceil(diffDays / 7) > 1 ? 's' : ''} ago`;
    return listingDate.toLocaleDateString();
  };

  const handleSaveToWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: Implement wishlist functionality
    console.log('Save to wishlist:', listing.id);
  };

  const handleContactOwner = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: Implement contact functionality
    console.log('Contact owner:', listing.userId);
  };

  if (layout === 'list') {
    return (
      <Card className="material-card overflow-hidden" data-testid={testId}>
        <Link href={`/listings/${listing.slug}`}>
          <div className="flex">
            {/* Image */}
            <div className="flex-shrink-0 w-48 h-32 relative">
              {listing.photos && listing.photos.length > 0 ? (
                <img 
                  src={listing.photos[0]} 
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <Package className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
              
              {/* Price Badge */}
              <div className="absolute top-3 left-3">
                <Badge className={listing.isFree ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"}>
                  {listing.isFree ? 'Free' : `$${listing.price}`}
                </Badge>
              </div>
              
              {/* Wishlist Button */}
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-3 right-3 p-2 bg-card/80 backdrop-blur-sm rounded-full hover:bg-card"
                onClick={handleSaveToWishlist}
                data-testid={`button-save-${listing.id}`}
              >
                <Heart className="w-4 h-4 text-muted-foreground" />
              </Button>
            </div>
            
            {/* Content */}
            <CardContent className="flex-1 p-6">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-foreground line-clamp-2">{listing.title}</h3>
                <div className="flex items-center text-sm text-muted-foreground ml-4">
                  <Calendar className="w-4 h-4 mr-1" />
                  <span>{formatDate(listing.createdAt!)}</span>
                </div>
              </div>
              
              <p className="text-muted-foreground mb-4 text-sm line-clamp-2">
                {listing.description}
              </p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="secondary">{listing.category.name}</Badge>
                <Badge variant="outline">{listing.condition}</Badge>
                {listing.quantity && (
                  <Badge variant="outline">{listing.quantity}</Badge>
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{listing.location}</span>
                </div>
                <Button 
                  size="sm"
                  onClick={handleContactOwner}
                  data-testid={`button-contact-${listing.id}`}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Contact
                </Button>
              </div>
            </CardContent>
          </div>
        </Link>
      </Card>
    );
  }

  return (
    <Card className="material-card overflow-hidden" data-testid={testId}>
      <Link href={`/listings/${listing.slug}`}>
        {/* Image */}
        <div className="aspect-video relative">
          {listing.photos && listing.photos.length > 0 ? (
            <img 
              src={listing.photos[0]} 
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <Package className="w-12 h-12 text-muted-foreground" />
            </div>
          )}
          
          {/* Price Badge */}
          <div className="absolute top-4 left-4">
            <Badge className={listing.isFree ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"}>
              {listing.isFree ? 'Free' : `$${listing.price}`}
            </Badge>
          </div>
          
          {/* Wishlist Button */}
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-4 right-4 p-2 bg-card/80 backdrop-blur-sm rounded-full hover:bg-card"
            onClick={handleSaveToWishlist}
            data-testid={`button-save-${listing.id}`}
          >
            <Heart className="w-4 h-4 text-muted-foreground" />
          </Button>
        </div>
        
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-lg font-semibold text-foreground line-clamp-2">{listing.title}</h3>
            <div className="flex items-center text-sm text-muted-foreground ml-4">
              <Calendar className="w-4 h-4 mr-1" />
              <span>{formatDate(listing.createdAt!)}</span>
            </div>
          </div>
          
          <p className="text-muted-foreground mb-4 text-sm line-clamp-2">
            {listing.description}
          </p>
          
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant="secondary">{listing.category.name}</Badge>
            <Badge variant="outline">{listing.condition}</Badge>
            {listing.quantity && (
              <Badge variant="outline">{listing.quantity}</Badge>
            )}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mr-1" />
              <span>{listing.location}</span>
            </div>
            <Button 
              size="sm"
              onClick={handleContactOwner}
              data-testid={`button-contact-${listing.id}`}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Contact
            </Button>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
