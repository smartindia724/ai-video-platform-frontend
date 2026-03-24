import React from 'react';
import { Link } from 'react-router-dom';

const footerLinks = {
  creativeTools: [
    { name: 'AI Video Generator', path: '/ai-video-generator' },
    { name: 'Text to Video AI', path: '/text-to-video' },
    { name: 'Image to Video', path: '/image-to-video' },
    { name: 'Reference to Video', path: '/reference-to-video' },
    { name: 'Image to Image AI', path: '/image-to-image' },
  ],
  videoModels: [
    { name: 'Fal.ai', path: '/model/fal-ai' },
    { name: 'Kling', path: '/model/kling' },
    { name: 'PixVerse', path: '/model/pixverse' },
  ],
  imageModels: [
    { name: 'Nano Banana', path: '/model/nano-banana' },
  ],
  /* apps: [
    { name: 'Music Video', path: '/app/music-video' },
    { name: 'UGC Video Ads', path: '/app/ugc-video-ads' },
    { name: 'News Video', path: '/app/news-video' },
    { name: 'Clone Viral Video', path: '/app/clone-viral-video' },
    { name: 'Story Video', path: '/app/story-video' },
    { name: 'Instagram Video', path: '/app/instagram-video' },
    { name: 'Facebook Video', path: '/app/facebook-video' },
    { name: 'B-Roll Video', path: '/app/b-roll-video' },
    { name: 'YouTube Outro Video', path: '/app/youtube-outro' },
    { name: 'Birthday Video', path: '/app/birthday-video' },
    { name: 'Tribute Video', path: '/app/tribute-video' },
    { name: 'More Apps', path: '/apps' },
  ], */
  company: [
    { name: 'About Us', path: '/about-us' },
    { name: 'Contact Us', path: '/contact-us' },
    { name: 'Pricing', path: '/pricing' },
    { name: 'API', path: '/api-docs' },
    { name: 'What\'s New', path: '/whats-new' },
    /*
    { name: 'MCP Server', path: '/mcp-server' },
    { name: 'Download App', path: '/download' },
    { name: 'Community', path: '/community' },
    { name: 'Resources', path: '/resources' },
    { name: 'Creative Partner Program', path: '/partner-program' },
    { name: 'Affiliate Program', path: '/affiliate' },
    */
    { name: 'Refund Policy', path: '/refund-policy' },
    { name: 'Privacy Policy', path: '/privacy-policy' },
    { name: 'Terms and Conditions', path: '/terms' },
  ]
};

export default function Footer() {
  return (
    <footer className="bg-[#050505] text-gray-400 py-16 px-8 mt-12 border-t border-white/5">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        
        {/* Creative Tools */}
        <div>
          <h3 className="text-white font-semibold mb-6">Creative Tools</h3>
          <ul className="space-y-4">
            {footerLinks.creativeTools.map((link) => (
              <li key={link.name}>
                <Link to={link.path} className="hover:text-white transition-colors flex items-center gap-2 text-sm">
                  {link.name}
                  {link.badge && (
                    <span className="text-[10px] font-bold bg-[#FF4D6D] text-white px-1.5 py-0.5 rounded">
                      {link.badge}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Video Models */}
        <div>
          <h3 className="text-white font-semibold mb-6">Video Models</h3>
          <ul className="space-y-4">
            {footerLinks.videoModels.map((link) => (
              <li key={link.name}>
                <Link to={link.path} className="hover:text-white transition-colors text-sm">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Image Models */}
        <div>
          <h3 className="text-white font-semibold mb-6">Image Models</h3>
          <ul className="space-y-4">
            {footerLinks.imageModels.map((link) => (
              <li key={link.name}>
                <Link to={link.path} className="hover:text-white transition-colors text-sm">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Apps */}
        {/*
        <div>
          <h3 className="text-white font-semibold mb-6">Apps</h3>
          <ul className="space-y-4">
            {footerLinks.apps?.map((link) => (
              <li key={link.name}>
                <Link to={link.path} className="hover:text-white transition-colors text-sm">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        */}

        {/* Company */}
        <div>
          <h3 className="text-white font-semibold mb-6">Company</h3>
          <ul className="space-y-4">
            {footerLinks.company.map((link) => (
              <li key={link.name}>
                <Link to={link.path} className="hover:text-white transition-colors text-sm">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </footer>
  );
}
