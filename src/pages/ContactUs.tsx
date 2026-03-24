import { Mail, MessageSquare } from 'lucide-react';

export default function ContactUs() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <h1 className="text-4xl font-bold text-white mb-6">Contact Us</h1>
      <p className="text-gray-400 mb-12">Have questions about FastGen.ai? We're here to help.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div>
          <h2 className="text-2xl font-semibold text-white mb-6">Get in Touch</h2>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/5 rounded-xl"><Mail className="w-6 h-6 text-[#FF4D6D]" /></div>
              <div>
                <h3 className="text-white font-medium">Email Support</h3>
                <p className="text-gray-400 text-sm mt-1">support@fastgen.ai</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/5 rounded-xl"><MessageSquare className="w-6 h-6 text-[#FF4D6D]" /></div>
              <div>
                <h3 className="text-white font-medium">Business Inquiries</h3>
                <p className="text-gray-400 text-sm mt-1">business@fastgen.ai</p>
              </div>
            </div>
          </div>
        </div>
        
        <form className="space-y-4 bg-[#121212] p-6 rounded-2xl border border-white/10">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Name</label>
            <input type="text" className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl py-2.5 px-4 text-white focus:outline-none focus:border-[#FF4D6D]/50" placeholder="Your name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
            <input type="email" className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl py-2.5 px-4 text-white focus:outline-none focus:border-[#FF4D6D]/50" placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Message</label>
            <textarea rows={4} className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl py-2.5 px-4 text-white focus:outline-none focus:border-[#FF4D6D]/50" placeholder="How can we help?"></textarea>
          </div>
          <button type="button" className="w-full bg-white text-black font-semibold rounded-xl py-3 hover:bg-gray-200 transition-colors">
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
