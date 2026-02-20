"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Maximize2, Volume2, Play, Pause, ChevronLeft, ChevronRight } from 'lucide-react';

interface Scene {
  room: string;
  script: string;
  movement: string;
  imageUrl: string;
}

interface WalkthroughPlayerProps {
  scenes: Scene[];
}

export default function WalkthroughPlayer({ scenes }: WalkthroughPlayerProps) {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const sceneDuration = 6000; // 6 seconds per scene

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentSceneIndex === scenes.length - 1) {
            return 100; // Stay at end or loop
          }
          setCurrentSceneIndex((prevIdx) => (prevIdx + 1) % scenes.length);
          return 0;
        }
        return prev + (100 / (sceneDuration / 100));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, currentSceneIndex, scenes.length]);

  const currentScene = scenes[currentSceneIndex];

  const getMovementProps = (movement: string) => {
    switch (movement) {
      case 'Zoom In':
        return { scale: [1, 1.2], x: 0, y: 0 };
      case 'Zoom Out':
        return { scale: [1.2, 1], x: 0, y: 0 };
      case 'Pan Left':
        return { scale: 1.1, x: ['5%', '-5%'], y: 0 };
      case 'Pan Right':
        return { scale: 1.1, x: ['-5%', '5%'], y: 0 };
      case 'Drone Up':
        return { scale: 1.1, x: 0, y: ['5%', '-5%'] };
      default:
        return { scale: [1, 1.1], x: 0, y: 0 };
    }
  };

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl group">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSceneIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0"
        >
          <motion.img
            src={currentScene.imageUrl}
            alt={currentScene.room}
            initial={currentScene.movement === 'Zoom Out' ? { scale: 1.2 } : { scale: 1 }}
            animate={getMovementProps(currentScene.movement)}
            transition={{ duration: sceneDuration / 1000, ease: "linear" }}
            className="w-full h-full object-cover"
          />
          
          {/* Cinematic Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />
          
          {/* Top Info */}
          <div className="absolute top-6 left-6 flex items-center gap-3">
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[10px] font-bold text-white tracking-[0.2em] uppercase">REC</span>
            </div>
            <div className="bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10">
              <span className="text-xs font-semibold text-white uppercase tracking-wider">{currentScene.room}</span>
            </div>
          </div>

          <div className="absolute top-6 right-6">
            <Camera size={20} className="text-white/60" />
          </div>

          {/* Subtitles/Script */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1 }}
            className="absolute bottom-20 left-10 right-10 text-center"
          >
            <p className="text-white text-lg md:text-xl font-medium drop-shadow-lg leading-relaxed italic">
              "{currentScene.script}"
            </p>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-black/80 to-transparent">
        {/* Progress Bar */}
        <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-white" 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1, ease: "linear" }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={() => setIsPlaying(!isPlaying)} className="text-white hover:scale-110 transition-transform">
              {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" />}
            </button>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  setCurrentSceneIndex(prev => (prev - 1 + scenes.length) % scenes.length);
                  setProgress(0);
                }}
                className="text-white/80 hover:text-white"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-white/80 text-xs font-mono">
                {String(currentSceneIndex + 1).padStart(2, '0')} / {String(scenes.length).padStart(2, '0')}
              </span>
              <button 
                onClick={() => {
                  setCurrentSceneIndex(prev => (prev + 1) % scenes.length);
                  setProgress(0);
                }}
                className="text-white/80 hover:text-white"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Volume2 size={20} className="text-white/80 cursor-pointer hover:text-white" />
            <Maximize2 size={20} className="text-white/80 cursor-pointer hover:text-white" />
          </div>
        </div>
      </div>

      <style jsx>{`
        .aspect-video {
          aspect-ratio: 16 / 9;
        }
      `}</style>
    </div>
  );
}
