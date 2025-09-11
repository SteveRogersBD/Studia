import React from 'react';
import { useNavigate } from 'react-router-dom';

const CTASection: React.FC = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate('/auth');
  };

  return (
    <section className="py-20 px-6 bg-background">
      <div className="max-w-4xl mx-auto text-center">
        {/* CTA Button */}
        <button
          onClick={handleGetStarted}
          className="
            relative inline-flex items-center justify-center
            px-8 py-4 text-lg font-semibold text-white
            bg-gradient-to-r from-neon-teal to-neon-aqua
            rounded-2xl border-0 cursor-pointer
            transition-all duration-300 ease-in-out
            hover:shadow-[0_0_40px_rgba(0,245,160,0.4)]
            hover:scale-105
            focus:outline-none focus:ring-4 focus:ring-neon-teal focus:ring-opacity-50
            active:scale-95
            font-inter
          "
          aria-label="Get started with Studia - Sign up or sign in"
          type="button"
        >
          <span className="relative z-10">
            Get Started
          </span>
          
          {/* Glow effect overlay */}
          <div className="
            absolute inset-0 rounded-2xl
            bg-gradient-to-r from-neon-teal to-neon-aqua
            opacity-0 hover:opacity-20
            transition-opacity duration-300
            blur-sm
          "></div>
        </button>
      </div>
    </section>
  );
};

export default CTASection;