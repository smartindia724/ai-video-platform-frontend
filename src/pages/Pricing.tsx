import { Check } from 'lucide-react';

export default function Pricing() {
  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-white mb-4">Simple, transparent pricing</h1>
        <p className="text-gray-400">Choose the perfect plan for your creative needs on FastGen.ai</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Free Plan */}
        <div className="bg-[#121212] border border-white/10 rounded-3xl p-8">
          <h3 className="text-xl font-semibold text-white mb-2">Basic</h3>
          <div className="text-4xl font-bold text-white mb-6">$0<span className="text-lg text-gray-500 font-normal">/mo</span></div>
          <p className="text-gray-400 text-sm mb-8">Perfect for trying out our AI models.</p>
          <button className="w-full bg-white/10 text-white font-semibold rounded-xl py-3 hover:bg-white/20 transition-colors mb-8">Current Plan</button>
          <ul className="space-y-4">
            {['50 daily credits', 'Standard generation speed', '720p video resolution', 'Watermarked exports'].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-gray-300 text-sm">
                <Check className="w-5 h-5 text-[#FF4D6D]" /> {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Pro Plan */}
        <div className="bg-gradient-to-b from-[#2A151A] to-[#121212] border border-[#FF4D6D]/30 rounded-3xl p-8 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#FF4D6D] text-white text-xs font-bold px-3 py-1 rounded-full">MOST POPULAR</div>
          <h3 className="text-xl font-semibold text-white mb-2">Pro</h3>
          <div className="text-4xl font-bold text-white mb-6">$19<span className="text-lg text-gray-500 font-normal">/mo</span></div>
          <p className="text-gray-400 text-sm mb-8">For creators who need more power.</p>
          <button className="w-full bg-[#FF4D6D] text-white font-semibold rounded-xl py-3 hover:bg-[#FF4D6D]/90 transition-colors mb-8">Upgrade to Pro</button>
          <ul className="space-y-4">
            {['1,000 monthly credits', 'Fast generation speed', '1080p video resolution', 'No watermarks', 'Commercial rights'].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-gray-300 text-sm">
                <Check className="w-5 h-5 text-[#FF4D6D]" /> {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Max Plan */}
        <div className="bg-[#121212] border border-white/10 rounded-3xl p-8">
          <h3 className="text-xl font-semibold text-white mb-2">Max</h3>
          <div className="text-4xl font-bold text-white mb-6">$49<span className="text-lg text-gray-500 font-normal">/mo</span></div>
          <p className="text-gray-400 text-sm mb-8">For professional studios and agencies.</p>
          <button className="w-full bg-white text-black font-semibold rounded-xl py-3 hover:bg-gray-200 transition-colors mb-8">Upgrade to Max</button>
          <ul className="space-y-4">
            {['3,000 monthly credits', 'Highest priority speed', '4K video resolution', 'No watermarks', 'Commercial rights', 'Early access to new models'].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-gray-300 text-sm">
                <Check className="w-5 h-5 text-[#FF4D6D]" /> {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
