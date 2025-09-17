import { useEffect } from "react";
import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import MaterialCategories from "@/components/material-categories";
import MaterialListings from "@/components/material-listings";
import Footer from "@/components/footer";

export default function Landing() {
  useEffect(() => {
    document.title = "WasteConnect - Construction Material Exchange Platform";
    
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Find and exchange surplus construction materials. Connect with contractors, builders, and homeowners to reduce waste and save costs.');
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <HeroSection />
      <MaterialCategories />
      <MaterialListings />
      <Footer />
    </div>
  );
}
