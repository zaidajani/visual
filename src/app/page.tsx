"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Loader2,
  Camera,
  Maximize2,
  Download,
  Share2,
  Wand2,
  Home,
  Palette,
  Ruler,
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';

const roomTypes = [
  { id: 'Living Room', icon: '🛋️' },
  { id: 'Bedroom', icon: '🛏️' },
  { id: 'Kitchen', icon: '🍳' },
  { id: 'Home Office', icon: '💻' },
  { id: 'Gaming Room', icon: '🎮' },
  { id: 'Bathroom', icon: '🛀' },
];

const styles = [
  { id: 'Cyberpunk', name: 'Cyberpunk', desc: 'Neon lights, dark tech, futuristic rain.' },
  { id: 'Boho', name: 'Boho', desc: 'Natural textures, plants, warm earth tones.' },
  { id: 'Minimalist', name: 'Minimalist', desc: 'Clean lines, white space, serene vibe.' },
  { id: 'Industrial', name: 'Industrial', desc: 'Exposed brick, metal, raw wood.' },
  { id: 'Mid-Century Modern', name: 'Mid-Century', desc: 'Retro vibes, tapered legs, organic shapes.' },
  { id: 'Japandi', name: 'Japandi', desc: 'Japanese elegance meets Scandi cool.' },
];

export default function DreamRoomAI() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ imageUrl: string; refinedPrompt: string } | null>(null);
  const [selectedRoom, setSelectedRoom] = useState(roomTypes[0].id);
  const [selectedStyle, setSelectedStyle] = useState(styles[0].id);
  const [dimensions, setDimensions] = useState('Large');
  const [additionalDetails, setAdditionalDetails] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/visualize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomType: selectedRoom,
          style: selectedStyle,
          dimensions,
          additionalDetails
        }),
      });

      if (!response.ok) throw new Error('Visualization failed');

      const data = await response.json();
      setResult(data);
      
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#d946ef', '#ec4899']
      });
    } catch (error: any) {
      console.error(error);
      alert('Failed to generate room visualization. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!result) return;
    try {
      const response = await fetch(result.imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dream-room-${selectedStyle.toLowerCase()}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <main className="min-h-screen bg-[#fafbff] dark:bg-[#020617] transition-colors duration-500">
      <div className="container mx-auto px-6 py-12 max-w-7xl">
        
        {/* Header Section */}
        <header className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest mb-6">
              <Sparkles size={14} />
              AI-Powered Interior Design
            </div>
            <h1 className="text-6xl md:text-7xl font-bold tracking-tight mb-6">
              Dream Room <br />
              <span className="premium-gradient">Visualizer</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Input your room specs and a style to see a stunning 3D-style photo of your perfectly decorated space.
            </p>
          </motion.div>
        </header>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          
          {/* Form Side */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 space-y-8"
          >
            <form onSubmit={handleSubmit} className="space-y-8 glass-card p-8">
              {/* Room Type */}
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Home size={14} /> Room Type
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {roomTypes.map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setSelectedRoom(room.id)}
                      className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${
                        selectedRoom === room.id 
                        ? 'border-primary bg-primary/5 shadow-md' 
                        : 'border-black/5 dark:border-white/10 hover:border-primary/50'
                      }`}
                    >
                      <span className="text-2xl">{room.icon}</span>
                      <span className="text-[10px] font-bold uppercase text-center">{room.id}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Style Selection */}
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Palette size={14} /> Aesthetic Style
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {styles.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedStyle(style.id)}
                      className={`p-4 rounded-2xl border transition-all text-left group ${
                        selectedStyle === style.id 
                        ? 'border-primary bg-primary/5 shadow-md' 
                        : 'border-black/5 dark:border-white/10 hover:border-primary/50'
                      }`}
                    >
                      <h4 className={`text-xs font-bold uppercase mb-1 ${selectedStyle === style.id ? 'text-primary' : ''}`}>
                        {style.name}
                      </h4>
                      <p className="text-[10px] text-muted-foreground leading-tight">{style.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Size & Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Ruler size={14} /> Room Size
                  </label>
                  <select 
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    className="w-full bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/10 rounded-xl px-4 py-3 text-sm font-medium focus:border-primary outline-none"
                  >
                    <option>Small (Studio)</option>
                    <option>Medium (Standard)</option>
                    <option>Large (Spacious)</option>
                    <option>Extra Large (Grand)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Info size={14} /> View Angle
                  </label>
                  <select className="w-full bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/10 rounded-xl px-4 py-3 text-sm font-medium focus:border-primary outline-none">
                    <option>Wide Angle</option>
                    <option>Eye Level</option>
                    <option>Top Down (Floorplan style)</option>
                    <option>Close-up Detail</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Additional Wishes (Optional)</label>
                <textarea 
                  value={additionalDetails}
                  onChange={(e) => setAdditionalDetails(e.target.value)}
                  placeholder="e.g. Add a large bookshelf, plenty of hanging plants, soft ambient lighting..."
                  className="w-full bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/10 rounded-xl px-4 py-3 text-sm min-h-[100px] focus:border-primary outline-none resize-none"
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-primary text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100 shadow-xl shadow-primary/20"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Visualizing Dreams...</span>
                  </>
                ) : (
                  <>
                    <Wand2 size={20} />
                    <span>Render My Room</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Preview Side */}
          <div className="lg:col-span-7 lg:sticky lg:top-12">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: "spring", damping: 20 }}
                  className="space-y-6"
                >
                  <div className="relative group rounded-3xl overflow-hidden shadow-2xl border border-black/5 dark:border-white/10">
                    <img 
                      src={result.imageUrl} 
                      alt="Dream Room Result" 
                      className="w-full aspect-square object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                       <div className="w-full flex justify-between items-center text-white">
                         <div className="flex items-center gap-2">
                           <Camera size={18} />
                           <span className="text-xs font-bold uppercase tracking-wider">{selectedStyle} {selectedRoom}</span>
                         </div>
                         <div className="flex gap-4">
                           <button onClick={handleDownload} className="p-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/40 transition-colors">
                             <Download size={18} />
                           </button>
                           <button className="p-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/40 transition-colors">
                             <Share2 size={18} />
                           </button>
                         </div>
                       </div>
                    </div>
                  </div>

                  <div className="glass-card p-6 border-l-4 border-primary">
                    <h3 className="text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Sparkles size={14} className="text-primary" /> AI Designer Context
                    </h3>
                    <p className="text-sm text-muted-foreground italic leading-relaxed">
                      "{result.refinedPrompt.substring(0, 250)}..."
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <button className="flex-1 bg-primary/10 text-primary border border-primary/20 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-primary/20 transition-colors">
                      Edit Prompt
                    </button>
                    <button className="flex-1 bg-black dark:bg-white text-white dark:text-black py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:opacity-80 transition-opacity">
                      Download HD Render
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full aspect-square rounded-[3rem] border-4 border-dashed border-black/5 dark:border-white/10 flex flex-col items-center justify-center text-center p-12 bg-black/[0.01] dark:bg-white/[0.01]"
                >
                  <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center mb-8">
                    <Palette size={40} className="text-primary opacity-40" />
                  </div>
                  <h3 className="text-lg font-bold uppercase tracking-widest mb-4">Awaiting Your Vision</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-10 leading-relaxed">
                    Select a style and room type on the left to see your dream space come to life in breathtaking 3D detail.
                  </p>
                  
                  <div className="flex gap-4">
                    <div className="w-3 h-3 rounded-full bg-primary/20" />
                    <div className="w-3 h-3 rounded-full bg-primary/40 animate-pulse" />
                    <div className="w-3 h-3 rounded-full bg-primary/20" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .premium-gradient {
          background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 50%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>
    </main>
  );
}
