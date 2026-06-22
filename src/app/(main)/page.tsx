import { HeroSection } from '@/components/landing/HeroSection';
import { FeatureGrid } from '@/components/landing/FeatureGrid';

export default function HomePage() { 
  return (
    <main className="min-h-screen bg-black">
      <HeroSection />
      <FeatureGrid />
      
      {/* Simple Footer */}
      <footer className="border-t border-white/10 py-12 text-center text-gray-500">
        <p>© {new Date().getFullYear()} CineVerse. All rights reserved.</p>
      </footer>
    </main>
  );
}