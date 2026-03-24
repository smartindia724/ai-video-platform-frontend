import { Home, Compass, Folder, Video, Image as ImageIcon, Bot, UserSquare, LayoutGrid, Wand2, Smile, Camera, Plus, Wrench, Smartphone, Code, Twitter, Facebook, Instagram, Youtube, MessageSquare } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className="w-64 bg-[#0A0A0A] border-r border-white/5 flex flex-col h-full shrink-0 overflow-y-auto custom-scrollbar">
      <div className="p-5 flex-1">
        <Link to="/" className="block text-2xl font-bold tracking-tight text-white mb-6">
          FastGen<span className="text-gray-400">.ai</span>
        </Link>
        
        <nav className="space-y-1 mb-8">
          <Link to="/" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors ${isActive('/') ? 'bg-white/5 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
            <Home className="w-5 h-5" />
            Home
          </Link>
          <Link to="/explore" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors ${isActive('/explore') ? 'bg-white/5 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
            <Compass className="w-5 h-5" />
            Explore
          </Link>
          <Link to="/assets" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors ${isActive('/assets') ? 'bg-white/5 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
            <Folder className="w-5 h-5" />
            Assets
          </Link>
        </nav>

        <div className="mb-8">
          <nav className="space-y-1">
            <Link to="/ai-image" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors ${isActive('/ai-image') ? 'bg-white/5 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
              <ImageIcon className="w-5 h-5" />
              AI Image
            </Link>
            <Link to="/ai-video" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors ${isActive('/ai-video') ? 'bg-white/5 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
              <Video className="w-5 h-5" />
              AI Video
            </Link>
            
            {/* Other Creation Features (Commented out as requested) */}
            {/*
            <Link to="/ai-agent" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
              <Bot className="w-5 h-5" />
              AI Agent
              <span className="ml-auto text-[10px] font-bold bg-[#FF4D6D] text-white px-1.5 py-0.5 rounded">Beta</span>
            </Link>
            <Link to="/ai-avatar" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
              <UserSquare className="w-5 h-5" />
              AI Avatar
            </Link>
            <Link to="/apps" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
              <LayoutGrid className="w-5 h-5" />
              Apps
            </Link>
            <Link to="/pro-effects" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
              <Wand2 className="w-5 h-5" />
              Pro Effects
            </Link>
            */}
          </nav>
        </div>

        {/* Entertainment Section (Commented out as requested) */}
        {/*
        <div className="mb-8">
          <div className="text-xs font-semibold text-gray-500 mb-3 px-3">Entertainment</div>
          <nav className="space-y-1">
            <Link to="/fun-effects" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
              <Smile className="w-5 h-5" />
              Fun Effects
            </Link>
            <Link to="/photo-effects" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
              <Camera className="w-5 h-5" />
              Photo Effects
            </Link>
          </nav>
        </div>
        */}

        <div className="mb-8">
          <nav className="space-y-1">
            <Link to="/ai-tools" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors ${isActive('/ai-tools') ? 'bg-white/5 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
              <Wrench className="w-5 h-5" />
              AI Tools
            </Link>
            <Link to="/app" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors ${isActive('/app') ? 'bg-white/5 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
              <Smartphone className="w-5 h-5" />
              App
            </Link>
            <Link to="/api" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors ${isActive('/api') ? 'bg-white/5 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
              <Code className="w-5 h-5" />
              API
            </Link>
          </nav>
        </div>

        <button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity mb-8">
          Upgrade Now
        </button>

        <div className="flex items-center justify-between px-2 text-gray-400">
          <a href="#" className="hover:text-white transition-colors"><Twitter className="w-4 h-4" /></a>
          <a href="#" className="hover:text-white transition-colors"><Facebook className="w-4 h-4" /></a>
          <a href="#" className="hover:text-white transition-colors"><Instagram className="w-4 h-4" /></a>
          <a href="#" className="hover:text-white transition-colors"><Youtube className="w-4 h-4" /></a>
          <a href="#" className="hover:text-white transition-colors"><MessageSquare className="w-4 h-4" /></a>
        </div>
      </div>
    </aside>
  );
}
