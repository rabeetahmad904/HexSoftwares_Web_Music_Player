import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music, ListMusic } from 'lucide-react';

// Gold-standard test tracks from high-availability global CDNs
const tracks = [
  {
    id: 1,
    title: "Symphonic Audio Test",
    artist: "Mozilla Sonic Labs",
    duration: "0:27",
    src: "https://raw.githubusercontent.com/mdn/learning-area/master/html/multimedia-and-embedding/video-and-audio-content/viper.mp3",
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=60"
  },
  {
    id: 2,
    title: "Retro Ambient Wave",
    artist: "Tech Media Group",
    duration: "1:56",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&auto=format&fit=crop&q=60"
  }
];

function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackProgress, setTrackProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);

  const currentTrack = tracks[currentTrackIndex];
  const audioRef = useRef(null);

  // Synchronize play/pause state with the declarative DOM element
  useEffect(() => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn("Playback engine waiting for interaction:", err);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  // Adjust volume when slider moves
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Native HTML5 Audio Event Listeners (Triggers state smoothly)
  const handleTimeUpdate = () => {
    setTrackProgress(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    setDuration(audioRef.current.duration || 0);
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setIsPlaying(true); // Auto-play next song
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setIsPlaying(true); // Auto-play previous song
  };

  const handleScrub = (value) => {
    audioRef.current.currentTime = value;
    setTrackProgress(value);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="flex h-screen bg-[#09090b] text-zinc-100 font-sans overflow-hidden">
      {/* Declarative Native Audio Element - Linked directly to Virtual DOM */}
      <audio 
        ref={audioRef}
        src={currentTrack.src}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleNext}
        preload="auto"
      />

      {/* Sidebar Component */}
      <aside className="w-64 bg-[#121214] p-6 hidden md:flex flex-col gap-6 border-r border-zinc-800">
        <div className="flex items-center gap-3 text-emerald-400">
          <Music size={28} className="animate-pulse" />
          <span className="text-xl font-bold tracking-tight text-white">HexStream</span>
        </div>
        <nav className="flex flex-col gap-3 mt-4">
          <button className="flex items-center gap-3 text-zinc-400 hover:text-white transition py-2 font-medium">
            <ListMusic size={20} />
            My Playlist
          </button>
        </nav>
      </aside>

      {/* Main Content Workspace */}
      <main className="flex-1 flex flex-col justify-between p-6 md:p-8 overflow-y-auto pb-32">
        <div className="max-w-4xl w-full mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-white tracking-wide">Featured Tracks</h2>
          <div className="flex flex-col gap-2">
            {tracks.map((track, index) => (
              <div 
                key={track.id}
                onClick={() => { setCurrentTrackIndex(index); setIsPlaying(true); }}
                className={`flex items-center justify-between p-4 rounded-xl cursor-pointer transition ${
                  index === currentTrackIndex 
                    ? 'bg-emerald-500/10 border border-emerald-500/30' 
                    : 'bg-[#121214] hover:bg-zinc-800/50 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-4">
                  <img src={track.cover} alt={track.title} className="w-12 h-12 rounded-lg object-cover shadow-md" />
                  <div>
                    <p className={`font-semibold ${index === currentTrackIndex ? 'text-emerald-400' : 'text-white'}`}>{track.title}</p>
                    <p className="text-sm text-zinc-400">{track.artist}</p>
                  </div>
                </div>
                <span className="text-sm text-zinc-400 font-medium">{track.duration}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Media Player Control Footer Dock */}
        <footer className="fixed bottom-0 left-0 right-0 bg-[#121214]/95 backdrop-blur-md border-t border-zinc-800 p-4 flex flex-col md:flex-row items-center justify-between gap-4 px-6 md:px-8 shadow-2xl">
          <div className="flex items-center gap-4 w-full md:w-1/4">
            <img src={currentTrack.cover} alt={currentTrack.title} className="w-14 h-14 rounded-lg object-cover shadow-lg" />
            <div className="truncate">
              <p className="font-semibold text-white text-sm md:text-base truncate">{currentTrack.title}</p>
              <p className="text-xs text-zinc-400 truncate">{currentTrack.artist}</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 w-full md:w-2/4">
            <div className="flex items-center gap-6">
              <button onClick={handlePrev} className="text-zinc-400 hover:text-white transition">
                <SkipBack size={22} />
              </button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)} 
                className="bg-white text-black p-3 rounded-full hover:scale-105 transition shadow-md"
              >
                {isPlaying ? <Pause size={22} fill="black" /> : <Play size={22} fill="black" className="ml-0.5" />}
              </button>
              <button onClick={handleNext} className="text-zinc-400 hover:text-white transition">
                <SkipForward size={22} />
              </button>
            </div>
            
            <div className="w-full flex items-center gap-3 text-xs text-zinc-400">
              <span>{formatTime(trackProgress)}</span>
              <input 
                type="range" 
                min="0"
                max={duration || 100}
                value={trackProgress}
                onChange={(e) => handleScrub(Number(e.target.value))}
                className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-emerald-400 hover:accent-emerald-300"
              />
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-1/4 justify-end text-zinc-400">
            <Volume2 size={18} />
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-20 md:w-24 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
            />
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;