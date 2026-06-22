import Link from 'next/link';
import { Film, Users, Briefcase, TrendingUp } from 'lucide-react';

const FEATURES = [
  {
    title: 'Studio Management',
    description: 'Upload scripts, analyze screenplays with AI, and track your production progress in one unified dashboard.',
    icon: Film,
    href: '/studio',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    title: 'Industry CRM',
    description: 'Keep track of casting directors, agents, and producers. Never lose a contact again.',
    icon: Briefcase,
    href: '/industry/crm',
    color: 'from-purple-500 to-pink-600',
  },
  {
    title: 'Talent Discovery',
    description: 'Find the perfect actors, directors, and crew members for your next masterpiece.',
    icon: Users,
    href: '/talent',
    color: 'from-emerald-400 to-teal-500',
  },
  {
    title: 'AI Script Analysis',
    description: 'Get deep insights into your screenplay pacing, dialogue, and commercial potential.',
    icon: TrendingUp,
    href: '/industry/ai-search',
    color: 'from-orange-400 to-red-500',
  },
];

export function FeatureGrid() {
  return (
    <div className="py-24 bg-black text-white relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Everything you need. <span className="text-gray-500">In one place.</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            CineVerse provides end-to-end tools to streamline your filmmaking process, from the first draft to the final cut.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {FEATURES.map((feature, index) => (
            <Link key={index} href={feature.href}>
              <div className="group relative h-full bg-white/5 border border-white/10 rounded-3xl p-8 overflow-hidden backdrop-blur-sm transition-all duration-500 hover:bg-white/10 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] hover:border-white/20 cursor-pointer">
                
                {/* Glow Effect on Hover */}
                <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${feature.color} rounded-full blur-[100px] opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none`}></div>
                
                <div className="relative z-10">
                  <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${feature.color} bg-opacity-10 mb-6 shadow-inner`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
                    {feature.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
