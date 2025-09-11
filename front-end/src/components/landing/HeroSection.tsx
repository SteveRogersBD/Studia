import React from 'react';

const HeroSection: React.FC = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Radial gradient background - #1A1A1A → #0E0E0E as specified in requirements */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at center, #1A1A1A 0%, #0E0E0E 100%)'
        }}
      ></div>
      
      {/* Noise overlay */}
      <div className="absolute inset-0 opacity-30 bg-noise"></div>
      
      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-text-primary mb-8 leading-tight font-inter">
          Study Smarter with Studia 📚
        </h1>
        
        <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-text-secondary max-w-4xl mx-auto leading-relaxed font-inter">
          Turn board photos, lecture recordings, YouTube links, and PDFs into clean notes, flashcards, and quizzes
        </p>
      </div>
    </section>
  );
};

export default HeroSection;