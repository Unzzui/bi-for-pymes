import { MinimalistHeroSection } from '@/components/landing/minimalist-hero-section';
import { MinimalistFeaturesSection } from '@/components/landing/minimalist-features-section';
import { ServicesExplanationSection } from '@/components/landing/services-explanation-section';
import { AnimatedGridPattern } from '@/components/magicui/animated-grid-pattern';
import { cn } from '@/lib/utils';

export default function HomePage() {
  return (
    <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: '#F9F8F5' }}>
      {/* Grid/Circuit Background Pattern */}
      <AnimatedGridPattern
        numSquares={60}
        maxOpacity={0.1}
        duration={3}
        repeatDelay={1}
        className={cn(
          "fixed inset-0 z-0",
          "[mask-image:radial-gradient(900px_circle_at_center,white,transparent)]",
          "stroke-primary/20 fill-primary/10"
        )}
        strokeDasharray="0"
        width={50}
        height={50}
      />
      
      {/* Content */}
      <div className="relative z-10">
        <MinimalistHeroSection />
        <ServicesExplanationSection />
        <MinimalistFeaturesSection />
      </div>
    </div>
  );
}
