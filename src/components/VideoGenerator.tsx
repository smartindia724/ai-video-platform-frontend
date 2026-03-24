import React, { useState, useRef, ChangeEvent, FormEvent, useEffect } from 'react';
import { Upload, Film, Loader2, Download, AlertCircle, CheckCircle2, Image as ImageIcon, Video, ChevronDown, Clock, Monitor, Maximize, ArrowUp, ChevronLeft, ChevronRight, Bot, User } from 'lucide-react';
import { generateContent, getJobStatus, getResultUrl, GenerationType } from '../utils/api';

export default function VideoGenerator({ initialTab = 'video' }: { initialTab?: 'video' | 'image' | 'agent' }) {
  const [activeTab, setActiveTab] = useState<'video' | 'image' | 'agent'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  
  const [status, setStatus] = useState<'idle' | 'generating' | 'success' | 'error'>('idle');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [outputType, setOutputType] = useState<'image' | 'video' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [pollCount, setPollCount] = useState(0);

  // Settings Popover State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [videoLength, setVideoLength] = useState('5s');
  const [resolution, setResolution] = useState('480p');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  
  const [selectedVideoModel, setSelectedVideoModel] = useState('Fal.ai');
  const [isVideoModelOpen, setIsVideoModelOpen] = useState(false);
  const videoModelRef = useRef<HTMLDivElement>(null);

  const [selectedImageModel, setSelectedImageModel] = useState('Nano Banana');
  const [isImageModelOpen, setIsImageModelOpen] = useState(false);
  const imageModelRef = useRef<HTMLDivElement>(null);

  const [videoGenMode, setVideoGenMode] = useState<'text-to-video' | 'image-to-video'>('image-to-video');
  const [isVideoGenModeOpen, setIsVideoGenModeOpen] = useState(false);
  const videoGenModeRef = useRef<HTMLDivElement>(null);

  const [imageGenMode, setImageGenMode] = useState<'text-to-image' | 'image-to-image'>('text-to-image');
  const [isImageGenModeOpen, setIsImageGenModeOpen] = useState(false);
  const imageGenModeRef = useRef<HTMLDivElement>(null);

  const popoverRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
      if (videoModelRef.current && !videoModelRef.current.contains(event.target as Node)) {
        setIsVideoModelOpen(false);
      }
      if (imageModelRef.current && !imageModelRef.current.contains(event.target as Node)) {
        setIsImageModelOpen(false);
      }
      if (videoGenModeRef.current && !videoGenModeRef.current.contains(event.target as Node)) {
        setIsVideoGenModeOpen(false);
      }
      if (imageGenModeRef.current && !imageGenModeRef.current.contains(event.target as Node)) {
        setIsImageGenModeOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      const validTypes = ["image/png", "image/jpeg", "image/jpg"];

      if (!validTypes.includes(file.type)) {
        setErrorMsg("Please upload a PNG or JPG image");
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg("File size must be less than 10MB");
        return;
      }

      setImage(file);
      setErrorMsg(null);

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const pollStatus = async (id: string) => {
    try {
      const res = await getJobStatus(id);
      setPollCount(prev => prev + 1);
      
      if (res.status === 'completed') {
        setVideoUrl(getResultUrl(id));
        setOutputType(res.output_type);
        setStatus('success');
      } else if (res.status === 'failed') {
        setErrorMsg('Generation failed on the server.');
        setStatus('error');
      } else {
        setTimeout(() => pollStatus(id), 3000);
      }
    } catch (err: any) {
      console.error('Polling error:', err);
      setErrorMsg('Lost connection to server while checking status.');
      setStatus('error');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!prompt.trim()) {
      setErrorMsg("Please enter a prompt");
      return;
    }

    setStatus('generating');
    setErrorMsg(null);
    setVideoUrl(null);
    setOutputType(null);
    setPollCount(0);

    try {
      let genType: GenerationType;
      if (activeTab === 'video') {
        genType = videoGenMode;
      } else {
        genType = imageGenMode;
      }

      if ((genType === 'image-to-video' || genType === 'image-to-image') && !image) {
        setErrorMsg(`Please select an image for ${genType === 'image-to-video' ? 'Image to Video' : 'Image to Image'}`);
        setStatus('idle');
        return;
      }

      const res = await generateContent({
        generationType: genType,
        prompt,
        image: image || undefined,
      });
      
      setJobId(res.job_id);
      pollStatus(res.job_id);
    } catch (err: any) {
      console.error('Generation error:', err);
      let msg = err.response?.data?.detail || err.message || 'Failed to connect to the backend server.';
      
      if (err.message === 'Network Error') {
        msg = "Network Error: Cannot connect to localhost:8000. Ensure your backend is running and has CORS enabled.";
      }
      
      setErrorMsg(msg);
      setStatus('error');
    }
  };

  const handleReset = () => {
    setImage(null);
    setPreview(null);
    setPrompt('');
    setStatus('idle');
    setVideoUrl(null);
    setOutputType(null);
    setErrorMsg(null);
    setJobId(null);
    setPollCount(0);
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full pb-10">
      
      {/* Tabs */}
      <div className="flex items-center gap-1">
        <div className="relative cursor-pointer" onClick={() => setActiveTab('video')}>
          {activeTab === 'video' && <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-500 rounded-t-2xl opacity-100"></div>}
          <button className={`relative px-8 py-3 flex items-center gap-2 font-semibold rounded-t-2xl transition-colors ${activeTab === 'video' ? 'text-white' : 'text-gray-400 hover:text-white bg-[#1C1C1E]'}`}>
            <Video className="w-5 h-5" />
            AI Video
          </button>
        </div>
        
        <div className="relative cursor-pointer" onClick={() => setActiveTab('image')}>
          {activeTab === 'image' && <div className="absolute inset-0 bg-gradient-to-r from-teal-400 to-lime-400 rounded-t-2xl opacity-100"></div>}
          <button className={`relative px-8 py-3 flex items-center gap-2 font-semibold rounded-t-2xl transition-colors ${activeTab === 'image' ? 'text-white' : 'text-gray-400 hover:text-white bg-[#1C1C1E]'}`}>
            <ImageIcon className="w-5 h-5" />
            AI Image
          </button>
        </div>

        <div className="relative cursor-pointer" onClick={() => setActiveTab('agent')}>
          <button className={`relative px-8 py-3 flex items-center gap-2 font-semibold rounded-t-2xl transition-colors ${activeTab === 'agent' ? 'text-white bg-[#1C1C1E]' : 'text-gray-400 hover:text-white bg-[#1C1C1E]'}`}>
            <Bot className="w-5 h-5" />
            AI Agent
            <span className="text-[10px] font-bold bg-[#FF4D6D] text-white px-1.5 py-0.5 rounded ml-1">Beta</span>
          </button>
        </div>
      </div>

      {/* Main Input Area */}
      <div className="bg-[#1C1C1E] rounded-b-2xl rounded-tr-2xl p-4 flex flex-col gap-4 shadow-2xl relative z-10 -mt-6">
        
        {/* Top Row: Image Upload + Prompt */}
        <div className="flex gap-4 items-stretch">
          
          {/* Image Upload Box */}
          {((activeTab === 'video' && videoGenMode === 'image-to-video') || 
            (activeTab === 'image' && imageGenMode === 'image-to-image')) && (
            <div 
              className="w-24 h-24 shrink-0 bg-[#2A2A2D] border border-dashed border-gray-600 rounded-xl flex items-center justify-center cursor-pointer hover:bg-[#333336] transition-colors relative overflow-hidden group"
              onClick={() => fileInputRef.current?.click()}
            >
              {preview ? (
                <>
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] font-medium text-white">Change</span>
                  </div>
                </>
              ) : (
                <div className="text-gray-400">
                  <Upload className="w-6 h-6" />
                </div>
              )}
              <input 
                type="file" 
                accept="image/png,image/jpeg,image/jpg"
                onChange={handleImageChange}
                ref={fileInputRef}
                className="hidden" 
              />
            </div>
          )}

          {/* Textarea */}
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter your idea to generate"
            className="flex-1 bg-transparent text-white placeholder-gray-500 resize-none outline-none py-2 text-sm"
          />
        </div>

        {/* Bottom Row: Controls */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex flex-wrap items-center gap-2">
            
            {activeTab === 'video' && (
              <>
                <button className="flex items-center gap-2 bg-[#2A2A2D] hover:bg-[#333336] text-[#FF4D6D] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5">
                  <Video className="w-4 h-4" />
                  AI Video
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </button>

                {/* Video Generation Mode Selector */}
                <div className="relative" ref={videoGenModeRef}>
                  <button 
                    onClick={() => setIsVideoGenModeOpen(!isVideoGenModeOpen)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5 ${isVideoGenModeOpen ? 'bg-[#333336] text-white' : 'bg-[#2A2A2D] hover:bg-[#333336] text-white'}`}
                  >
                    <ImageIcon className="w-4 h-4 text-gray-400" />
                    {videoGenMode === 'text-to-video' ? 'Text to Video' : 'Image to Video'}
                    <ChevronDown className="w-3 h-3 text-gray-400" />
                  </button>

                  {isVideoGenModeOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-40 bg-[#1C1C1E] border border-white/10 rounded-xl shadow-2xl p-2 z-50 flex flex-col gap-1">
                      {/* <button
                        onClick={() => { setVideoGenMode('text-to-video'); setIsVideoGenModeOpen(false); }}
                        className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${videoGenMode === 'text-to-video' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white hover:bg-[#2A2A2D]'}`}
                      >
                        Text to Video
                      </button> */}
                      <button
                        onClick={() => { setVideoGenMode('image-to-video'); setIsVideoGenModeOpen(false); }}
                        className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${videoGenMode === 'image-to-video' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white hover:bg-[#2A2A2D]'}`}
                      >
                        Image to Video
                      </button>
                    </div>
                  )}
                </div>

                {/* Video Model Selector */}
                <div className="relative" ref={videoModelRef}>
                  <button 
                    onClick={() => setIsVideoModelOpen(!isVideoModelOpen)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5 ${isVideoModelOpen ? 'bg-[#333336] text-white' : 'bg-[#2A2A2D] hover:bg-[#333336] text-white'}`}
                  >
                    <div className="w-4 h-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-[8px] font-bold text-white">
                      {selectedVideoModel.charAt(0)}
                    </div>
                    {selectedVideoModel}
                    <ChevronDown className="w-3 h-3 text-gray-400" />
                  </button>

                  {isVideoModelOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-40 bg-[#1C1C1E] border border-white/10 rounded-xl shadow-2xl p-2 z-50 flex flex-col gap-1">
                      {['Fal.ai', 'Kling', 'PixVerse'].map(model => (
                        <button
                          key={model}
                          onClick={() => { setSelectedVideoModel(model); setIsVideoModelOpen(false); }}
                          className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${selectedVideoModel === model ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white hover:bg-[#2A2A2D]'}`}
                        >
                          {model}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Combined Settings Button & Popover */}
                {/*
                <div className="relative" ref={popoverRef}>
                  <button 
                    onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                    className={`flex items-center gap-3 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5 ${isSettingsOpen ? 'bg-[#333336] text-white' : 'bg-[#2A2A2D] hover:bg-[#333336] text-gray-300'}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {videoLength}
                    </div>
                    <div className="w-px h-3 bg-gray-600"></div>
                    <div>{resolution}</div>
                    <div className="w-px h-3 bg-gray-600"></div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-3.5 h-2.5 border-2 border-current rounded-[2px]" />
                      {aspectRatio}
                    </div>
                  </button>

                  {isSettingsOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-80 bg-[#1C1C1E] border border-white/10 rounded-xl shadow-2xl p-4 z-50">
                      <div className="mb-5">
                        <div className="text-xs text-gray-400 mb-2">Video Length</div>
                        <div className="flex gap-2 bg-[#0A0A0A] p-1 rounded-lg">
                          <button onClick={() => setVideoLength('5s')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${videoLength === '5s' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>5s</button>
                          <button onClick={() => setVideoLength('10s')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${videoLength === '10s' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>10s</button>
                        </div>
                      </div>
                      
                      <div className="mb-5">
                        <div className="text-xs text-gray-400 mb-2">Resolution</div>
                        <div className="flex gap-2 bg-[#0A0A0A] p-1 rounded-lg">
                          <button onClick={() => setResolution('480p')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${resolution === '480p' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>480p</button>
                          <button onClick={() => setResolution('720p')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${resolution === '720p' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>720p</button>
                          <button onClick={() => setResolution('1080p')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${resolution === '1080p' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>1080p</button>
                        </div>
                      </div>

                      <div>
                        <div className="text-xs text-gray-400 mb-2">Aspect Ratio</div>
                        <div className="flex gap-1 bg-[#0A0A0A] p-1 rounded-lg">
                          <button onClick={() => setAspectRatio('16:9')} className={`flex-1 py-2 flex flex-col items-center gap-1.5 rounded-md transition-colors ${aspectRatio === '16:9' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>
                            <div className="w-5 h-3 border-2 border-current rounded-[2px]" />
                            <span className="text-xs">16:9</span>
                          </button>
                          <button onClick={() => setAspectRatio('9:16')} className={`flex-1 py-2 flex flex-col items-center gap-1.5 rounded-md transition-colors ${aspectRatio === '9:16' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>
                            <div className="w-3 h-5 border-2 border-current rounded-[2px]" />
                            <span className="text-xs">9:16</span>
                          </button>
                          <button onClick={() => setAspectRatio('4:3')} className={`flex-1 py-2 flex flex-col items-center gap-1.5 rounded-md transition-colors ${aspectRatio === '4:3' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>
                            <div className="w-4 h-3 border-2 border-current rounded-[2px]" />
                            <span className="text-xs">4:3</span>
                          </button>
                          <button onClick={() => setAspectRatio('3:4')} className={`flex-1 py-2 flex flex-col items-center gap-1.5 rounded-md transition-colors ${aspectRatio === '3:4' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>
                            <div className="w-3 h-4 border-2 border-current rounded-[2px]" />
                            <span className="text-xs">3:4</span>
                          </button>
                          <button onClick={() => setAspectRatio('1:1')} className={`flex-1 py-2 flex flex-col items-center gap-1.5 rounded-md transition-colors ${aspectRatio === '1:1' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>
                            <div className="w-4 h-4 border-2 border-current rounded-[2px]" />
                            <span className="text-xs">1:1</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                */}

                <button className="flex items-center justify-center w-8 h-8 bg-[#2A2A2D] hover:bg-[#333336] text-gray-400 rounded-lg transition-colors border border-white/5">
                  <span className="leading-none mb-2">...</span>
                </button>
              </>
            )}

            {activeTab === 'image' && (
              <>
                {/* Image Generation Mode Selector */}
                <div className="relative" ref={imageGenModeRef}>
                  <button 
                    onClick={() => setIsImageGenModeOpen(!isImageGenModeOpen)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5 ${isImageGenModeOpen ? 'bg-[#333336] text-white' : 'bg-[#2A2A2D] hover:bg-[#333336] text-[#FF4D6D]'}`}
                  >
                    <ImageIcon className="w-4 h-4" />
                    {imageGenMode === 'text-to-image' ? 'Text to Image' : 'Image to Image'}
                    <ChevronDown className="w-3 h-3 text-gray-400" />
                  </button>

                  {isImageGenModeOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-40 bg-[#1C1C1E] border border-white/10 rounded-xl shadow-2xl p-2 z-50 flex flex-col gap-1">
                      <button
                        onClick={() => { setImageGenMode('text-to-image'); setIsImageGenModeOpen(false); }}
                        className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${imageGenMode === 'text-to-image' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white hover:bg-[#2A2A2D]'}`}
                      >
                        Text to Image
                      </button>
                      <button
                        onClick={() => { setImageGenMode('image-to-image'); setIsImageGenModeOpen(false); }}
                        className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${imageGenMode === 'image-to-image' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white hover:bg-[#2A2A2D]'}`}
                      >
                        Image to Image
                      </button>
                    </div>
                  )}
                </div>

                {/* Image Model Selector */}
                <div className="relative" ref={imageModelRef}>
                  <button 
                    onClick={() => setIsImageModelOpen(!isImageModelOpen)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5 ${isImageModelOpen ? 'bg-[#333336] text-white' : 'bg-[#2A2A2D] hover:bg-[#333336] text-white'}`}
                  >
                    <div className="w-4 h-4 rounded-full bg-gradient-to-br from-teal-400 to-lime-500 flex items-center justify-center text-[8px] font-bold text-white">
                      {selectedImageModel.charAt(0)}
                    </div>
                    {selectedImageModel}
                    <ChevronDown className="w-3 h-3 text-gray-400" />
                  </button>

                  {isImageModelOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-40 bg-[#1C1C1E] border border-white/10 rounded-xl shadow-2xl p-2 z-50 flex flex-col gap-1">
                      {['Nano Banana'].map(model => (
                        <button
                          key={model}
                          onClick={() => { setSelectedImageModel(model); setIsImageModelOpen(false); }}
                          className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${selectedImageModel === model ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white hover:bg-[#2A2A2D]'}`}
                        >
                          {model}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button className="flex items-center gap-3 bg-[#2A2A2D] hover:bg-[#333336] text-gray-300 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 border-2 border-current rounded-[2px]" />
                    1:1
                  </div>
                  <div className="w-px h-3 bg-gray-600"></div>
                  <div className="flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" />
                    1
                  </div>
                </button>

                <button className="flex items-center gap-2 bg-[#2A2A2D] hover:bg-[#333336] text-gray-300 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5">
                  <User className="w-4 h-4" />
                  Auto
                </button>

                <button className="flex items-center justify-center w-8 h-8 bg-[#2A2A2D] hover:bg-[#333336] text-gray-400 rounded-lg transition-colors border border-white/5">
                  <span className="leading-none mb-2">...</span>
                </button>
              </>
            )}

          </div>

          <div className="flex items-center gap-3 shrink-0 ml-4">
            <span className="text-xs text-gray-500 font-medium">
              {activeTab === 'video' ? '10 Credits' : '4 Credits'}
            </span>
            <button 
              onClick={handleSubmit}
              disabled={status === 'generating'}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status === 'generating' ? (
                <Loader2 className="w-4 h-4 text-white animate-spin" />
              ) : (
                <ArrowUp className="w-4 h-4 text-white" />
              )}
            </button>
          </div>
        </div>
        
        {/* Error Message Inline */}
        {errorMsg && (
          <div className="mt-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <p className="text-xs text-red-400">{errorMsg}</p>
          </div>
        )}
      </div>

      {/* Dynamic Content Area: Gallery or Result */}
      {status === 'idle' || status === 'error' ? (
        <div className="mt-4">
          <div className="grid grid-cols-3 gap-4">
            {/* Card 1 */}
            <div className="group relative rounded-2xl overflow-hidden cursor-pointer">
              <img src="https://picsum.photos/seed/sora/600/400" alt="Sora Updates" className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4">
                <h3 className="text-white font-bold text-lg">SORA 2 UPDATES</h3>
              </div>
              <div className="mt-3">
                <p className="text-sm font-medium text-white">Face Upload Now Supported</p>
              </div>
              <button className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                <ChevronLeft className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Card 2 */}
            <div className="group relative rounded-2xl overflow-hidden cursor-pointer">
              <img src="https://picsum.photos/seed/banana/600/400" alt="Nano Banana" className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4">
                <h3 className="text-white font-bold text-lg">NANO BANANA 2</h3>
              </div>
              <div className="mt-3">
                <p className="text-sm font-medium text-white">Fast Premium Level Quality with Consistent Subjects</p>
              </div>
            </div>

            {/* Card 3 */}
            <div className="group relative rounded-2xl overflow-hidden cursor-pointer">
              <img src="https://picsum.photos/seed/seedream/600/400" alt="Seedream" className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4">
                <h3 className="text-white font-bold text-lg">Seedream 5</h3>
              </div>
              <div className="mt-3">
                <p className="text-sm font-medium text-white">Supports Real-Time Web Search</p>
              </div>
              <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                <ChevronRight className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 bg-[#1C1C1E] rounded-2xl p-6 border border-white/5 flex flex-col items-center justify-center min-h-[400px]">
          {status === 'generating' && (
            <div className="text-center">
              <div className="relative w-16 h-16 mx-auto mb-6">
                <div className="absolute inset-0 border-4 border-[#FF4D6D]/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-[#FF4D6D] rounded-full border-t-transparent animate-spin"></div>
              </div>
              <h3 className="text-base font-semibold text-white mb-2">Processing {activeTab === 'video' ? 'Video' : 'Image'}</h3>
              <p className="text-sm text-gray-400 mb-6">Generating your masterpiece...</p>
              <div className="w-64 h-1.5 bg-white/10 rounded-full overflow-hidden mx-auto">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 to-[#FF4D6D] rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${Math.min(10 + pollCount * 5, 95)}%` }}
                />
              </div>
            </div>
          )}

          {status === 'success' && videoUrl && (
            <div className="w-full h-full flex flex-col items-center">
              <div className="w-full max-w-3xl bg-black rounded-xl overflow-hidden border border-white/10 shadow-2xl flex justify-center">
                {outputType === 'image' ? (
                  <img 
                    src={videoUrl} 
                    alt="Generated result" 
                    className="w-full h-auto max-h-[500px] object-contain"
                  />
                ) : (
                  <video 
                    src={videoUrl} 
                    controls 
                    autoPlay 
                    loop 
                    className="w-full h-auto max-h-[500px] object-contain"
                  />
                )}
              </div>
              <div className="mt-6 flex gap-4">
                <button 
                  onClick={handleReset}
                  className="px-6 py-2.5 bg-[#2A2A2D] hover:bg-[#333336] text-white rounded-xl text-sm font-medium transition-colors"
                >
                  Create Another
                </button>
                <a 
                  href={videoUrl} 
                  download={`generated_${outputType}_${jobId}.${outputType === 'image' ? 'png' : 'mp4'}`}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-[#FF4D6D] hover:opacity-90 text-white rounded-xl text-sm font-medium transition-opacity flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download {outputType === 'image' ? 'Image' : 'Video'}
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


// Old Code (commented out): -------------------------------------------


// import React, { useState, useRef, ChangeEvent, FormEvent, useEffect } from 'react';
// import { Upload, Film, Loader2, Download, AlertCircle, CheckCircle2, Image as ImageIcon, Video, ChevronDown, Clock, Monitor, Maximize, ArrowUp, ChevronLeft, ChevronRight, Bot, User } from 'lucide-react';
// import { generateVideo, getJobStatus, getResultUrl } from '../utils/api';

// export default function VideoGenerator() {
//   const [activeTab, setActiveTab] = useState<'video' | 'image' | 'agent'>('video');
  
//   const [image, setImage] = useState<File | null>(null);
//   const [preview, setPreview] = useState<string | null>(null);
//   const [prompt, setPrompt] = useState('');
  
//   const [status, setStatus] = useState<'idle' | 'generating' | 'success' | 'error'>('idle');
//   const [videoUrl, setVideoUrl] = useState<string | null>(null);
//   const [errorMsg, setErrorMsg] = useState<string | null>(null);
//   const [jobId, setJobId] = useState<string | null>(null);
//   const [pollCount, setPollCount] = useState(0);

//   // Settings Popover State
//   const [isSettingsOpen, setIsSettingsOpen] = useState(false);
//   const [videoLength, setVideoLength] = useState('5s');
//   const [resolution, setResolution] = useState('480p');
//   const [aspectRatio, setAspectRatio] = useState('16:9');
  
//   const [selectedVideoModel, setSelectedVideoModel] = useState('Fal.ai');
//   const [isVideoModelOpen, setIsVideoModelOpen] = useState(false);
//   const videoModelRef = useRef<HTMLDivElement>(null);

//   const [selectedImageModel, setSelectedImageModel] = useState('Nano Banana');
//   const [isImageModelOpen, setIsImageModelOpen] = useState(false);
//   const imageModelRef = useRef<HTMLDivElement>(null);

//   const popoverRef = useRef<HTMLDivElement>(null);
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   useEffect(() => {
//     function handleClickOutside(event: MouseEvent) {
//       if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
//         setIsSettingsOpen(false);
//       }
//       if (videoModelRef.current && !videoModelRef.current.contains(event.target as Node)) {
//         setIsVideoModelOpen(false);
//       }
//       if (imageModelRef.current && !imageModelRef.current.contains(event.target as Node)) {
//         setIsImageModelOpen(false);
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];

//     if (file) {
//       const validTypes = ["image/png", "image/jpeg", "image/jpg"];

//       if (!validTypes.includes(file.type)) {
//         setErrorMsg("Please upload a PNG or JPG image");
//         return;
//       }

//       if (file.size > 10 * 1024 * 1024) {
//         setErrorMsg("File size must be less than 10MB");
//         return;
//       }

//       setImage(file);
//       setErrorMsg(null);

//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setPreview(reader.result as string);
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const pollStatus = async (id: string) => {
//     try {
//       const res = await getJobStatus(id);
//       setPollCount(prev => prev + 1);
      
//       if (res.status === 'completed') {
//         setVideoUrl(getResultUrl(id));
//         setStatus('success');
//       } else if (res.status === 'failed') {
//         setErrorMsg('Video generation failed on the server.');
//         setStatus('error');
//       } else {
//         setTimeout(() => pollStatus(id), 3000);
//       }
//     } catch (err: any) {
//       console.error('Polling error:', err);
//       setErrorMsg('Lost connection to server while checking status.');
//       setStatus('error');
//     }
//   };

//   const handleSubmit = async (e: FormEvent) => {
//     e.preventDefault();

//     if (!image) {
//       setErrorMsg("Please select an image");
//       return;
//     }

//     if (!prompt.trim()) {
//       setErrorMsg("Please enter a prompt");
//       return;
//     }

//     setStatus('generating');
//     setErrorMsg(null);
//     setVideoUrl(null);
//     setPollCount(0);

//     try {
//       const res = await generateVideo(image, prompt);
//       setJobId(res.job_id);
//       pollStatus(res.job_id);
//     } catch (err: any) {
//       console.error('Generation error:', err);
//       let msg = err.response?.data?.detail || err.message || 'Failed to connect to the backend server.';
      
//       if (err.message === 'Network Error') {
//         msg = "Network Error: Cannot connect to localhost:8000. Ensure your backend is running and has CORS enabled.";
//       }
      
//       setErrorMsg(msg);
//       setStatus('error');
//     }
//   };

//   const handleReset = () => {
//     setImage(null);
//     setPreview(null);
//     setPrompt('');
//     setStatus('idle');
//     setVideoUrl(null);
//     setErrorMsg(null);
//     setJobId(null);
//     setPollCount(0);
//   };

//   return (
//     <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full pb-10">
      
//       {/* Tabs */}
//       <div className="flex items-center gap-1">
//         <div className="relative cursor-pointer" onClick={() => setActiveTab('video')}>
//           {activeTab === 'video' && <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-500 rounded-t-2xl opacity-100"></div>}
//           <button className={`relative px-8 py-3 flex items-center gap-2 font-semibold rounded-t-2xl transition-colors ${activeTab === 'video' ? 'text-white' : 'text-gray-400 hover:text-white bg-[#1C1C1E]'}`}>
//             <Video className="w-5 h-5" />
//             AI Video
//           </button>
//         </div>
        
//         <div className="relative cursor-pointer" onClick={() => setActiveTab('image')}>
//           {activeTab === 'image' && <div className="absolute inset-0 bg-gradient-to-r from-teal-400 to-lime-400 rounded-t-2xl opacity-100"></div>}
//           <button className={`relative px-8 py-3 flex items-center gap-2 font-semibold rounded-t-2xl transition-colors ${activeTab === 'image' ? 'text-white' : 'text-gray-400 hover:text-white bg-[#1C1C1E]'}`}>
//             <ImageIcon className="w-5 h-5" />
//             AI Image
//           </button>
//         </div>

//         <div className="relative cursor-pointer" onClick={() => setActiveTab('agent')}>
//           <button className={`relative px-8 py-3 flex items-center gap-2 font-semibold rounded-t-2xl transition-colors ${activeTab === 'agent' ? 'text-white bg-[#1C1C1E]' : 'text-gray-400 hover:text-white bg-[#1C1C1E]'}`}>
//             <Bot className="w-5 h-5" />
//             AI Agent
//             <span className="text-[10px] font-bold bg-[#FF4D6D] text-white px-1.5 py-0.5 rounded ml-1">Beta</span>
//           </button>
//         </div>
//       </div>

//       {/* Main Input Area */}
//       <div className="bg-[#1C1C1E] rounded-b-2xl rounded-tr-2xl p-4 flex flex-col gap-4 shadow-2xl relative z-10 -mt-6">
        
//         {/* Top Row: Image Upload + Prompt */}
//         <div className="flex gap-4 items-stretch">
          
//           {/* Image Upload Box */}
//           <div 
//             className="w-24 h-24 shrink-0 bg-[#2A2A2D] border border-dashed border-gray-600 rounded-xl flex items-center justify-center cursor-pointer hover:bg-[#333336] transition-colors relative overflow-hidden group"
//             onClick={() => fileInputRef.current?.click()}
//           >
//             {preview ? (
//               <>
//                 <img src={preview} alt="Preview" className="w-full h-full object-cover" />
//                 <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
//                   <span className="text-[10px] font-medium text-white">Change</span>
//                 </div>
//               </>
//             ) : (
//               <div className="text-gray-400">
//                 <Upload className="w-6 h-6" />
//               </div>
//             )}
//             <input 
//               type="file" 
//               accept="image/png,image/jpeg,image/jpg"
//               onChange={handleImageChange}
//               ref={fileInputRef}
//               className="hidden" 
//             />
//           </div>

//           {/* Textarea */}
//           <textarea
//             value={prompt}
//             onChange={(e) => setPrompt(e.target.value)}
//             placeholder="Enter your idea to generate"
//             className="flex-1 bg-transparent text-white placeholder-gray-500 resize-none outline-none py-2 text-sm"
//           />
//         </div>

//         {/* Bottom Row: Controls */}
//         <div className="flex items-center justify-between mt-4">
//           <div className="flex flex-wrap items-center gap-2">
            
//             {activeTab === 'video' && (
//               <>
//                 <button className="flex items-center gap-2 bg-[#2A2A2D] hover:bg-[#333336] text-[#FF4D6D] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5">
//                   <Video className="w-4 h-4" />
//                   AI Video
//                   <ChevronDown className="w-3 h-3 text-gray-400" />
//                 </button>

//                 <button className="flex items-center gap-2 bg-[#2A2A2D] hover:bg-[#333336] text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5">
//                   <ImageIcon className="w-4 h-4 text-gray-400" />
//                   Text/Image to Video
//                   <ChevronDown className="w-3 h-3 text-gray-400" />
//                 </button>

//                 {/* Video Model Selector */}
//                 <div className="relative" ref={videoModelRef}>
//                   <button 
//                     onClick={() => setIsVideoModelOpen(!isVideoModelOpen)}
//                     className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5 ${isVideoModelOpen ? 'bg-[#333336] text-white' : 'bg-[#2A2A2D] hover:bg-[#333336] text-white'}`}
//                   >
//                     <div className="w-4 h-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-[8px] font-bold text-white">
//                       {selectedVideoModel.charAt(0)}
//                     </div>
//                     {selectedVideoModel}
//                     <ChevronDown className="w-3 h-3 text-gray-400" />
//                   </button>

//                   {isVideoModelOpen && (
//                     <div className="absolute bottom-full left-0 mb-2 w-40 bg-[#1C1C1E] border border-white/10 rounded-xl shadow-2xl p-2 z-50 flex flex-col gap-1">
//                       {['Fal.ai', 'Kling', 'PixVerse'].map(model => (
//                         <button
//                           key={model}
//                           onClick={() => { setSelectedVideoModel(model); setIsVideoModelOpen(false); }}
//                           className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${selectedVideoModel === model ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white hover:bg-[#2A2A2D]'}`}
//                         >
//                           {model}
//                         </button>
//                       ))}
//                     </div>
//                   )}
//                 </div>

//                 {/* Combined Settings Button & Popover */}
//                 <div className="relative" ref={popoverRef}>
//                   <button 
//                     onClick={() => setIsSettingsOpen(!isSettingsOpen)}
//                     className={`flex items-center gap-3 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5 ${isSettingsOpen ? 'bg-[#333336] text-white' : 'bg-[#2A2A2D] hover:bg-[#333336] text-gray-300'}`}
//                   >
//                     <div className="flex items-center gap-1.5">
//                       <Clock className="w-3.5 h-3.5" />
//                       {videoLength}
//                     </div>
//                     <div className="w-px h-3 bg-gray-600"></div>
//                     <div>{resolution}</div>
//                     <div className="w-px h-3 bg-gray-600"></div>
//                     <div className="flex items-center gap-1.5">
//                       <div className="w-3.5 h-2.5 border-2 border-current rounded-[2px]" />
//                       {aspectRatio}
//                     </div>
//                   </button>

//                   {/* Settings Popover */}
//                   {isSettingsOpen && (
//                     <div className="absolute bottom-full left-0 mb-2 w-80 bg-[#1C1C1E] border border-white/10 rounded-xl shadow-2xl p-4 z-50">
//                       {/* Video Length */}
//                       <div className="mb-5">
//                         <div className="text-xs text-gray-400 mb-2">Video Length</div>
//                         <div className="flex gap-2 bg-[#0A0A0A] p-1 rounded-lg">
//                           <button onClick={() => setVideoLength('5s')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${videoLength === '5s' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>5s</button>
//                           <button onClick={() => setVideoLength('10s')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${videoLength === '10s' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>10s</button>
//                         </div>
//                       </div>
                      
//                       {/* Resolution */}
//                       <div className="mb-5">
//                         <div className="text-xs text-gray-400 mb-2">Resolution</div>
//                         <div className="flex gap-2 bg-[#0A0A0A] p-1 rounded-lg">
//                           <button onClick={() => setResolution('480p')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${resolution === '480p' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>480p</button>
//                           <button onClick={() => setResolution('720p')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${resolution === '720p' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>720p</button>
//                           <button onClick={() => setResolution('1080p')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${resolution === '1080p' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>1080p</button>
//                         </div>
//                       </div>

//                       {/* Aspect Ratio */}
//                       <div>
//                         <div className="text-xs text-gray-400 mb-2">Aspect Ratio</div>
//                         <div className="flex gap-1 bg-[#0A0A0A] p-1 rounded-lg">
//                           <button onClick={() => setAspectRatio('16:9')} className={`flex-1 py-2 flex flex-col items-center gap-1.5 rounded-md transition-colors ${aspectRatio === '16:9' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>
//                             <div className="w-5 h-3 border-2 border-current rounded-[2px]" />
//                             <span className="text-xs">16:9</span>
//                           </button>
//                           <button onClick={() => setAspectRatio('9:16')} className={`flex-1 py-2 flex flex-col items-center gap-1.5 rounded-md transition-colors ${aspectRatio === '9:16' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>
//                             <div className="w-3 h-5 border-2 border-current rounded-[2px]" />
//                             <span className="text-xs">9:16</span>
//                           </button>
//                           <button onClick={() => setAspectRatio('4:3')} className={`flex-1 py-2 flex flex-col items-center gap-1.5 rounded-md transition-colors ${aspectRatio === '4:3' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>
//                             <div className="w-4 h-3 border-2 border-current rounded-[2px]" />
//                             <span className="text-xs">4:3</span>
//                           </button>
//                           <button onClick={() => setAspectRatio('3:4')} className={`flex-1 py-2 flex flex-col items-center gap-1.5 rounded-md transition-colors ${aspectRatio === '3:4' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>
//                             <div className="w-3 h-4 border-2 border-current rounded-[2px]" />
//                             <span className="text-xs">3:4</span>
//                           </button>
//                           <button onClick={() => setAspectRatio('1:1')} className={`flex-1 py-2 flex flex-col items-center gap-1.5 rounded-md transition-colors ${aspectRatio === '1:1' ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white'}`}>
//                             <div className="w-4 h-4 border-2 border-current rounded-[2px]" />
//                             <span className="text-xs">1:1</span>
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 <button className="flex items-center justify-center w-8 h-8 bg-[#2A2A2D] hover:bg-[#333336] text-gray-400 rounded-lg transition-colors border border-white/5">
//                   <span className="leading-none mb-2">...</span>
//                 </button>
//               </>
//             )}

//             {activeTab === 'image' && (
//               <>
//                 <button className="flex items-center gap-2 bg-[#2A2A2D] hover:bg-[#333336] text-[#FF4D6D] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5">
//                   <ImageIcon className="w-4 h-4" />
//                   AI Image
//                   <ChevronDown className="w-3 h-3 text-gray-400" />
//                 </button>

//                 {/* Image Model Selector */}
//                 <div className="relative" ref={imageModelRef}>
//                   <button 
//                     onClick={() => setIsImageModelOpen(!isImageModelOpen)}
//                     className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5 ${isImageModelOpen ? 'bg-[#333336] text-white' : 'bg-[#2A2A2D] hover:bg-[#333336] text-white'}`}
//                   >
//                     <div className="w-4 h-4 rounded-full bg-gradient-to-br from-teal-400 to-lime-500 flex items-center justify-center text-[8px] font-bold text-white">
//                       {selectedImageModel.charAt(0)}
//                     </div>
//                     {selectedImageModel}
//                     <ChevronDown className="w-3 h-3 text-gray-400" />
//                   </button>

//                   {isImageModelOpen && (
//                     <div className="absolute bottom-full left-0 mb-2 w-40 bg-[#1C1C1E] border border-white/10 rounded-xl shadow-2xl p-2 z-50 flex flex-col gap-1">
//                       {['Nano Banana'].map(model => (
//                         <button
//                           key={model}
//                           onClick={() => { setSelectedImageModel(model); setIsImageModelOpen(false); }}
//                           className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${selectedImageModel === model ? 'bg-[#2A2A2D] text-white' : 'text-gray-400 hover:text-white hover:bg-[#2A2A2D]'}`}
//                         >
//                           {model}
//                         </button>
//                       ))}
//                     </div>
//                   )}
//                 </div>

//                 <button className="flex items-center gap-3 bg-[#2A2A2D] hover:bg-[#333336] text-gray-300 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5">
//                   <div className="flex items-center gap-1.5">
//                     <div className="w-3.5 h-3.5 border-2 border-current rounded-[2px]" />
//                     1:1
//                   </div>
//                   <div className="w-px h-3 bg-gray-600"></div>
//                   <div className="flex items-center gap-1.5">
//                     <ImageIcon className="w-3.5 h-3.5" />
//                     1
//                   </div>
//                 </button>

//                 <button className="flex items-center gap-2 bg-[#2A2A2D] hover:bg-[#333336] text-gray-300 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-white/5">
//                   <User className="w-4 h-4" />
//                   Auto
//                 </button>

//                 <button className="flex items-center justify-center w-8 h-8 bg-[#2A2A2D] hover:bg-[#333336] text-gray-400 rounded-lg transition-colors border border-white/5">
//                   <span className="leading-none mb-2">...</span>
//                 </button>
//               </>
//             )}

//           </div>

//           <div className="flex items-center gap-3 shrink-0 ml-4">
//             <span className="text-xs text-gray-500 font-medium">
//               {activeTab === 'video' ? '10 Credits' : '4 Credits'}
//             </span>
//             <button 
//               onClick={handleSubmit}
//               disabled={status === 'generating'}
//               className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//               {status === 'generating' ? (
//                 <Loader2 className="w-4 h-4 text-white animate-spin" />
//               ) : (
//                 <ArrowUp className="w-4 h-4 text-white" />
//               )}
//             </button>
//           </div>
//         </div>
        
//         {/* Error Message Inline */}
//         {errorMsg && (
//           <div className="mt-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2">
//             <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
//             <p className="text-xs text-red-400">{errorMsg}</p>
//           </div>
//         )}
//       </div>

//       {/* Dynamic Content Area: Gallery or Result */}
//       {status === 'idle' || status === 'error' ? (
//         <div className="mt-4">
//           <div className="grid grid-cols-3 gap-4">
//             {/* Card 1 */}
//             <div className="group relative rounded-2xl overflow-hidden cursor-pointer">
//               <img src="https://picsum.photos/seed/sora/600/400" alt="Sora Updates" className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
//               <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4">
//                 <h3 className="text-white font-bold text-lg">SORA 2 UPDATES</h3>
//               </div>
//               <div className="mt-3">
//                 <p className="text-sm font-medium text-white">Face Upload Now Supported</p>
//               </div>
//               <button className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
//                 <ChevronLeft className="w-5 h-5 text-white" />
//               </button>
//             </div>

//             {/* Card 2 */}
//             <div className="group relative rounded-2xl overflow-hidden cursor-pointer">
//               <img src="https://picsum.photos/seed/banana/600/400" alt="Nano Banana" className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
//               <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4">
//                 <h3 className="text-white font-bold text-lg">NANO BANANA 2</h3>
//               </div>
//               <div className="mt-3">
//                 <p className="text-sm font-medium text-white">Fast Premium Level Quality with Consistent Subjects</p>
//               </div>
//             </div>

//             {/* Card 3 */}
//             <div className="group relative rounded-2xl overflow-hidden cursor-pointer">
//               <img src="https://picsum.photos/seed/seedream/600/400" alt="Seedream" className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
//               <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4">
//                 <h3 className="text-white font-bold text-lg">Seedream 5</h3>
//               </div>
//               <div className="mt-3">
//                 <p className="text-sm font-medium text-white">Supports Real-Time Web Search</p>
//               </div>
//               <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
//                 <ChevronRight className="w-5 h-5 text-white" />
//               </button>
//             </div>
//           </div>
//         </div>
//       ) : (
//         <div className="mt-4 bg-[#1C1C1E] rounded-2xl p-6 border border-white/5 flex flex-col items-center justify-center min-h-[400px]">
//           {status === 'generating' && (
//             <div className="text-center">
//               <div className="relative w-16 h-16 mx-auto mb-6">
//                 <div className="absolute inset-0 border-4 border-[#FF4D6D]/20 rounded-full"></div>
//                 <div className="absolute inset-0 border-4 border-[#FF4D6D] rounded-full border-t-transparent animate-spin"></div>
//               </div>
//               <h3 className="text-base font-semibold text-white mb-2">Processing {activeTab === 'video' ? 'Video' : 'Image'}</h3>
//               <p className="text-sm text-gray-400 mb-6">Generating your masterpiece...</p>
//               <div className="w-64 h-1.5 bg-white/10 rounded-full overflow-hidden mx-auto">
//                 <div 
//                   className="h-full bg-gradient-to-r from-purple-500 to-[#FF4D6D] rounded-full transition-all duration-1000 ease-out"
//                   style={{ width: `${Math.min(10 + pollCount * 5, 95)}%` }}
//                 />
//               </div>
//             </div>
//           )}

//           {status === 'success' && videoUrl && (
//             <div className="w-full h-full flex flex-col items-center">
//               <div className="w-full max-w-3xl bg-black rounded-xl overflow-hidden border border-white/10 shadow-2xl">
//                 <video 
//                   src={videoUrl} 
//                   controls 
//                   autoPlay 
//                   loop 
//                   className="w-full h-auto max-h-[500px] object-contain"
//                 />
//               </div>
//               <div className="mt-6 flex gap-4">
//                 <button 
//                   onClick={handleReset}
//                   className="px-6 py-2.5 bg-[#2A2A2D] hover:bg-[#333336] text-white rounded-xl text-sm font-medium transition-colors"
//                 >
//                   Create Another
//                 </button>
//                 <a 
//                   href={videoUrl} 
//                   download={`generated_video_${jobId}.mp4`}
//                   className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-[#FF4D6D] hover:opacity-90 text-white rounded-xl text-sm font-medium transition-opacity flex items-center gap-2"
//                 >
//                   <Download className="w-4 h-4" />
//                   Download MP4
//                 </a>
//               </div>
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// Old Code (commented out): -------------------------------------------
