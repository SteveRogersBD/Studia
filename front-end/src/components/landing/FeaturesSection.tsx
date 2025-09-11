import React from 'react';

interface FeatureCard {
  icon: string;
  title: string;
  description: string;
  glowColor: string;
}

const features: FeatureCard[] = [
  {
    icon: '📸',
    title: 'Snap Notes',
    description: 'Capture class boards and convert to PDF notes',
    glowColor: 'hover:shadow-[0_0_30px_rgba(0,245,160,0.3)]', // neon-teal glow
  },
  {
    icon: '🎤',
    title: 'Record Lecture',
    description: 'Transcribe and summarize into structured notes',
    glowColor: 'hover:shadow-[0_0_30px_rgba(157,80,187,0.3)]', // neon-purple glow
  },
  {
    icon: '▶️',
    title: 'YouTube to Notes',
    description: 'Paste a link and get clean study notes',
    glowColor: 'hover:shadow-[0_0_30px_rgba(255,106,0,0.3)]', // neon-orange glow
  },
  {
    icon: '📄',
    title: 'Flashcards & Quizzes',
    description: 'Auto-generate practice sets from your notes',
    glowColor: 'hover:shadow-[0_0_30px_rgba(39,192,255,0.3)]', // neon-cyan glow
  },
];

const FeaturesSection: React.FC = () => {
  return (
    <section className="py-20 px-6 bg-background">
      <div className="max-w-6xl mx-auto">
        {/* Features Grid - 2x2 on desktop, 1x4 on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`
                bg-card border border-border rounded-2xl p-6 
                transition-all duration-300 ease-in-out
                hover:bg-card-elevated hover:border-opacity-60
                ${feature.glowColor}
                group cursor-pointer
              `}
            >
              {/* Icon */}
              <div className="text-4xl md:text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              
              {/* Title */}
              <h3 className="text-xl md:text-2xl font-bold text-text-primary mb-3 font-inter">
                {feature.title}
              </h3>
              
              {/* Description */}
              <p className="text-text-secondary text-base md:text-lg leading-relaxed font-inter">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;