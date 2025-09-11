import React from 'react';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import CTASection from '../components/landing/CTASection';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      {/* Hero Section - Full viewport height with radial gradient */}
      <HeroSection />
      
      {/* Features Section - Showcases 4 key features */}
      <FeaturesSection />
      
      {/* Call-to-Action Section - Get Started button */}
      <CTASection />
    </div>
  );
};

export default LandingPage;