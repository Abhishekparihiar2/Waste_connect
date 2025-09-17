import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Plus, Package, MessageCircle, User, Eye, Edit, Trash2 } from "lucide-react";
import type { ListingWithDetails } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    document.title = "My Dashboard - WasteConnect";
  }, []);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: userListings, isLoading: isLoadingListings, error: listingsError } = useQuery({
    queryKey: ['/api/user/listings'],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: unreadCount, isLoading: isLoadingUnread } = useQuery({
    queryKey: ['/api/messages/unread-count'],
    enabled: isAuthenticated,
    retry: false,
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (listingsError && isUnauthorizedError(listingsError as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [listingsError, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">Loading...</div>
        </div>
        <Footer />
      </div>
    );
  }

  const listings = userListings || [];
  const activeListings = listings.filter((l: ListingWithDetails) => l.isActive);
  const totalViews = listings.reduce((sum: number, l: ListingWithDetails) => sum + (l.viewCount || 0), 0);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">My Dashboard</h1>
            <p className="text-muted-foreground">Manage your listings and monitor your activity</p>
          </div>
          <Link href="/create-listing">
            <Button className="mt-4 sm:mt-0" data-testid="button-create-listing">
              <Plus className="w-5 h-5 mr-2" />
              Create New Listing
            </Button>
          </Link>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Package className="w-6 h-6 text-primary" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-muted-foreground">Active Listings</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-active-listings">
                    {isLoadingListings ? "..." : activeListings.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <Eye className="w-6 h-6 text-accent" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-muted-foreground">Total Views</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-views">
                    {isLoadingListings ? "..." : totalViews}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-secondary/10 rounded-lg">
                  <MessageCircle className="w-6 h-6 text-secondary" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-muted-foreground">New Messages</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-new-messages">
                    {isLoadingUnread ? "..." : unreadCount?.count || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-muted-foreground">Total Listings</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-listings">
                    {isLoadingListings ? "..." : listings.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dashboard Tabs */}
        <Card>
          <Tabs defaultValue="listings" className="w-full">
            <CardHeader>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="listings" data-testid="tab-my-listings">My Listings</TabsTrigger>
                <TabsTrigger value="messages" data-testid="tab-messages">Messages</TabsTrigger>
                <TabsTrigger value="profile" data-testid="tab-profile">Profile Settings</TabsTrigger>
                <TabsTrigger value="watchlist" data-testid="tab-watchlist">Watchlist</TabsTrigger>
              </TabsList>
            </CardHeader>
            
            <TabsContent value="listings" className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-foreground">My Active Listings</h3>
              </div>

              {isLoadingListings ? (
                <div className="text-center py-8">Loading your listings...</div>
              ) : listings.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No listings yet</h3>
                  <p className="text-muted-foreground mb-4">Create your first listing to start exchanging materials.</p>
                  <Link href="/create-listing">
                    <Button data-testid="button-create-first-listing">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Your First Listing
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Material</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Category</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Price</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Views</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {listings.map((listing: ListingWithDetails) => (
                        <tr key={listing.id} className="border-b border-border/50 hover:bg-muted/30">
                          <td className="py-4 px-4">
                            <div className="flex items-center">
                              {listing.photos && listing.photos.length > 0 ? (
                                <img 
                                  src={listing.photos[0]} 
                                  alt={listing.title}
                                  className="w-12 h-12 object-cover rounded" 
                                />
                              ) : (
                                <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                                  <Package className="w-6 h-6 text-muted-foreground" />
                                </div>
                              )}
                              <div className="ml-3">
                                <p className="text-sm font-medium text-foreground">{listing.title}</p>
                                <p className="text-xs text-muted-foreground">
                                  Posted {new Date(listing.createdAt!).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-sm text-muted-foreground">
                            {listing.category.name}
                          </td>
                          <td className="py-4 px-4 text-sm font-medium text-foreground">
                            {listing.isFree ? 'Free' : `$${listing.price}`}
                          </td>
                          <td className="py-4 px-4 text-sm text-muted-foreground">
                            {listing.viewCount || 0}
                          </td>
                          <td className="py-4 px-4">
                            <Badge variant={listing.isActive ? "default" : "secondary"}>
                              {listing.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                data-testid={`button-edit-${listing.id}`}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                data-testid={`button-delete-${listing.id}`}
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="messages" className="p-6">
              <div className="text-center py-8">
                <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">Messages</h3>
                <p className="text-muted-foreground mb-4">View and manage your conversations here.</p>
                <Link href="/messages">
                  <Button data-testid="button-view-messages">
                    View All Messages
                  </Button>
                </Link>
              </div>
            </TabsContent>
            
            <TabsContent value="profile" className="p-6">
              <div className="text-center py-8">
                <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">Profile Settings</h3>
                <p className="text-muted-foreground">Manage your account settings and preferences.</p>
              </div>
            </TabsContent>
            
            <TabsContent value="watchlist" className="p-6">
              <div className="text-center py-8">
                <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">Watchlist</h3>
                <p className="text-muted-foreground">Keep track of materials you're interested in.</p>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
      
      <Footer />
    </div>
  );
}
