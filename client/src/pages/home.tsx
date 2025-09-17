import { useEffect } from "react";
import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import MaterialCategories from "@/components/material-categories";
import MaterialListings from "@/components/material-listings";
import Footer from "@/components/footer";

export default function Home() {
  useEffect(() => {
    document.title = "WasteConnect - Dashboard";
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
