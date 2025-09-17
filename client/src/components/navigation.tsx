import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, Package, User, MessageCircle, LayoutDashboard, LogOut } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location === path;

  const AuthButtons = () => {
    if (isLoading) {
      return <div className="w-20 h-9 bg-muted animate-pulse rounded-md"></div>;
    }

    if (isAuthenticated && user) {
      return (
        <div className="flex items-center space-x-4">
          <Link href="/messages">
            <Button 
              variant="ghost" 
              size="sm"
              className="relative"
              data-testid="button-messages"
            >
              <MessageCircle className="w-5 h-5" />
            </Button>
          </Link>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="button-user-menu">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || 'User'} />
                  <AvatarFallback>
                    {user.firstName ? user.firstName[0] : user.email?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <div className="flex items-center justify-start gap-2 p-2">
                <div className="flex flex-col space-y-1 leading-none">
                  <p className="font-medium">{user.firstName} {user.lastName}</p>
                  <p className="w-[200px] truncate text-sm text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard" data-testid="link-dashboard">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/create-listing" data-testid="link-create-listing">
                  <Package className="mr-2 h-4 w-4" />
                  Create Listing
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <a href="/api/logout" data-testid="link-logout">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    }

    return (
      <div className="flex items-center space-x-4">
        <a href="/api/login">
          <Button variant="secondary" size="sm" data-testid="button-sign-in">
            Sign In
          </Button>
        </a>
        <a href="/api/login?redirectTo=/create-listing">
          <Button size="sm" data-testid="button-list-materials">
            List Materials
          </Button>
        </a>
      </div>
    );
  };

  return (
    <nav className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center" data-testid="link-home">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <svg 
                  className="w-5 h-5 text-primary-foreground" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth="2" 
                    d="M4 7v10c0 2.21 3.58 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.58 4 8 4s8-1.79 8-4M4 7c0-2.21 3.58-4 8-4s8 1.79 8 4"
                  />
                </svg>
              </div>
              <h1 className="ml-3 text-xl font-bold text-foreground">WasteConnect</h1>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/search">
              <Button 
                variant={isActive('/search') ? 'default' : 'ghost'}
                data-testid="link-browse-materials"
              >
                Browse Materials
              </Button>
            </Link>
            <Button variant="ghost" data-testid="link-how-it-works">
              How it Works
            </Button>
            <Button variant="ghost" data-testid="link-about">
              About
            </Button>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            <div className="hidden sm:block">
              <AuthButtons />
            </div>

            {/* Mobile menu button */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" className="md:hidden p-2" data-testid="button-mobile-menu">
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <div className="flex flex-col space-y-4 mt-8">
                  <Link href="/search">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-link-browse-materials"
                    >
                      Browse Materials
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    data-testid="mobile-link-how-it-works"
                  >
                    How it Works
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    data-testid="mobile-link-about"
                  >
                    About
                  </Button>
                  
                  {/* Mobile Auth Buttons */}
                  <div className="sm:hidden pt-4 border-t border-border">
                    {isAuthenticated && user ? (
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3 p-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user.profileImageUrl || undefined} />
                            <AvatarFallback>
                              {user.firstName ? user.firstName[0] : 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{user.firstName} {user.lastName}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                        <Link href="/dashboard">
                          <Button 
                            variant="ghost" 
                            className="w-full justify-start"
                            onClick={() => setMobileMenuOpen(false)}
                            data-testid="mobile-link-dashboard"
                          >
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            Dashboard
                          </Button>
                        </Link>
                        <Link href="/create-listing">
                          <Button 
                            variant="ghost" 
                            className="w-full justify-start"
                            onClick={() => setMobileMenuOpen(false)}
                            data-testid="mobile-link-create-listing"
                          >
                            <Package className="mr-2 h-4 w-4" />
                            Create Listing
                          </Button>
                        </Link>
                        <a href="/api/logout">
                          <Button 
                            variant="ghost" 
                            className="w-full justify-start"
                            data-testid="mobile-link-logout"
                          >
                            <LogOut className="mr-2 h-4 w-4" />
                            Log out
                          </Button>
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <a href="/api/login" className="block">
                          <Button 
                            variant="secondary" 
                            className="w-full"
                            data-testid="mobile-button-sign-in"
                          >
                            Sign In
                          </Button>
                        </a>
                        <a href="/api/login" className="block">
                          <Button 
                            className="w-full"
                            data-testid="mobile-button-list-materials"
                          >
                            List Materials
                          </Button>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
