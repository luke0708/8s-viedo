import React, { useState, useRef } from 'react';
import { generateVideoConcepts, generateVeoVideo } from './geminiService';
import { VideoConcept, GeneratedVideo } from './types';
import { ConceptCard } from './components/ConceptCard';
import { 
  Wand2, 
  Loader2, 
  Play, 
  Download, 
  RefreshCw, 
  Video as VideoIcon, 
  Smartphone,
  Clapperboard,
  ChevronRight,
  AlertCircle,
  Copy
} from 'lucide-react';

const SUGGESTIONS = [
  "东京雨夜街头的赛博朋克小吃摊",
  "一只毛茸茸的猫咪第一次发现下雪",
  "未来派奢华运动鞋广告",
  "POV视角：夕阳下在城市屋顶跑酷"
];

export default function App() {
  const [topic, setTopic] = useState('');
  const [isBrainstorming, setIsBrainstorming] = useState(false);
  const [concepts, setConcepts] = useState<VideoConcept[]>([]);
  const [selectedConcept, setSelectedConcept] = useState<VideoConcept | null>(null);
  
  // Video Generation State
  const [generatedVideo, setGeneratedVideo] = useState<GeneratedVideo>({ uri: null, state: 'idle' });
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleBrainstorm = async () => {
    if (!topic.trim()) return;
    
    setIsBrainstorming(true);
    setConcepts([]);
    setSelectedConcept(null);
    setGeneratedVideo({ uri: null, state: 'idle' });

    try {
      const results = await generateVideoConcepts(topic, "High energy, trending, cinematic");
      setConcepts(results);
      if (results.length > 0) {
        setSelectedConcept(results[0]);
      }
    } catch (error) {
      console.error(error);
      alert("生成创意失败，请重试。");
    } finally {
      setIsBrainstorming(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!selectedConcept) return;

    setGeneratedVideo({ uri: null, state: 'generating' });

    try {
      // Use promptForVeo from the concept
      const uri = await generateVeoVideo(selectedConcept.promptForVeo, '9:16');
      setGeneratedVideo({ uri, state: 'completed' });
    } catch (error: any) {
      console.error(error);
      setGeneratedVideo({ uri: null, state: 'failed', error: error.message || "未知错误" });
    }
  };

  const retryGeneration = () => {
     handleGenerateVideo();
  };

  return (
    <div className="min-h-screen bg-[#0f0f11] text-white overflow-x-hidden selection:bg-purple-500/30">
      
      {/* Navbar */}
      <nav className="border-b border-white/5 glass-panel sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold shadow-lg shadow-purple-500/20">
              V
            </div>
            <span className="font-bold text-lg tracking-tight">VeoTok <span className="text-zinc-500 font-normal">Studio</span></span>
          </div>
          <div className="text-xs text-zinc-500 border border-white/10 px-3 py-1 rounded-full">
            技术支持: Google Gemini 2.5 & Veo 3.1
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
        
        {/* Hero / Input Section */}
        <section className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
            AI 驱动 <span className="gradient-text">8秒爆款视频</span> 创作
          </h1>
          <p className="text-zinc-400 max-w-2xl mx-auto mb-8 text-lg">
            输入你的创意，获取爆款钩子，并使用 Veo 即刻生成电影级短片。专为 TikTok 和抖音打造。
          </p>

          <div className="max-w-2xl mx-auto relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex gap-2 p-2 bg-[#18181b] rounded-xl border border-white/10 shadow-2xl">
              <input 
                type="text" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleBrainstorm()}
                placeholder="例如：霓虹灯下的赛博朋克武士..."
                className="flex-1 bg-transparent px-4 py-3 outline-none text-white placeholder-zinc-500 text-lg"
              />
              <button 
                onClick={handleBrainstorm}
                disabled={isBrainstorming || !topic}
                className={`
                  px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all shrink-0
                  ${isBrainstorming || !topic 
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                    : 'bg-white text-black hover:bg-zinc-200 shadow-lg shadow-white/10'
                  }
                `}
              >
                {isBrainstorming ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}
                <span className="hidden sm:inline">头脑风暴</span>
              </button>
            </div>
          </div>

          {!concepts.length && !isBrainstorming && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {SUGGESTIONS.map((s, i) => (
                <button 
                  key={i}
                  onClick={() => setTopic(s)}
                  className="text-xs sm:text-sm text-zinc-500 hover:text-white bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full transition-colors border border-white/5"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Workspace Layout */}
        {concepts.length > 0 && (
          <div className="grid lg:grid-cols-12 gap-8 animate-fade-in-up">
            
            {/* Left Col: Concept Selection */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Clapperboard className="w-5 h-5 text-purple-400" />
                  创意方案
                </h2>
                <span className="text-xs text-zinc-500 uppercase tracking-wider font-medium">点击选择</span>
              </div>
              
              <div className="space-y-3">
                {concepts.map((concept) => (
                  <ConceptCard 
                    key={concept.id}
                    concept={concept}
                    onSelect={setSelectedConcept}
                    isSelected={selectedConcept?.id === concept.id}
                  />
                ))}
              </div>
            </div>

            {/* Right Col: Editor & Preview */}
            <div className="lg:col-span-7">
              {selectedConcept && (
                <div className="glass-panel rounded-3xl p-1 h-full flex flex-col">
                  {/* Veo Output Window */}
                  <div className="relative aspect-[9/16] bg-black rounded-[20px] overflow-hidden shadow-2xl mx-auto w-full max-w-[400px] border border-white/10">
                    
                    {generatedVideo.state === 'idle' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-zinc-900/50">
                        <Smartphone className="w-16 h-16 text-zinc-700 mb-4" />
                        <h3 className="text-xl font-bold text-zinc-200">准备渲染</h3>
                        <p className="text-sm text-zinc-500 mt-2 max-w-[240px]">
                          基于选定的创意，使用 Veo 生成高质量 AI 视频。
                        </p>
                      </div>
                    )}

                    {generatedVideo.state === 'generating' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-black/80 backdrop-blur-sm">
                        <div className="relative w-20 h-20 mb-6">
                           <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full"></div>
                           <div className="absolute inset-0 border-4 border-t-purple-500 rounded-full animate-spin"></div>
                           <Loader2 className="absolute inset-0 m-auto w-8 h-8 text-purple-500 animate-pulse" />
                        </div>
                        <h3 className="text-lg font-bold animate-pulse text-white">正在构筑像素奇迹...</h3>
                        <p className="text-xs text-zinc-400 mt-2">可能需要一分钟，请稍候</p>
                      </div>
                    )}

                    {generatedVideo.state === 'failed' && (
                       <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-red-950/20">
                          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                          <h3 className="text-lg font-bold text-red-200">生成失败</h3>
                          <p className="text-xs text-red-400 mt-2 text-center mb-6">{generatedVideo.error}</p>
                          <button 
                            onClick={retryGeneration}
                            className="bg-red-500/20 hover:bg-red-500/30 text-red-200 px-6 py-2 rounded-full text-sm font-medium transition-colors"
                          >
                            重试
                          </button>
                       </div>
                    )}

                    {generatedVideo.state === 'completed' && generatedVideo.uri && (
                      <video 
                        ref={videoRef}
                        src={generatedVideo.uri} 
                        controls 
                        autoPlay 
                        loop 
                        className="w-full h-full object-cover"
                      />
                    )}

                    {/* Overlay Controls for Idle State */}
                    {generatedVideo.state === 'idle' && (
                       <div className="absolute bottom-8 left-0 right-0 flex justify-center z-10">
                          <button
                            onClick={handleGenerateVideo}
                            className="group relative inline-flex items-center justify-center px-8 py-3 font-bold text-white transition-all duration-200 bg-white rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white hover:bg-zinc-100 text-black shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                          >
                            <VideoIcon className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                            生成视频
                          </button>
                       </div>
                    )}
                  </div>

                  {/* Concept Details below the "Phone" */}
                  <div className="p-6 mt-4 border-t border-white/5 flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-purple-500/20 text-purple-300 text-xs font-bold rounded-full uppercase tracking-wider border border-purple-500/20">
                        {selectedConcept.style}
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-400 text-xs font-bold rounded-full border border-white/5">
                        {selectedConcept.estimatedDuration}
                      </span>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="bg-[#121214] p-4 rounded-xl border border-white/5">
                        <label className="text-xs text-zinc-500 uppercase font-bold tracking-wider mb-2 block">
                          视觉画面描述
                        </label>
                        <p className="text-zinc-300 text-sm leading-relaxed">
                          {selectedConcept.visualDescription}
                        </p>
                      </div>

                      <div className="bg-[#121214] p-4 rounded-xl border border-white/5">
                        <label className="text-xs text-zinc-500 uppercase font-bold tracking-wider mb-2 block flex justify-between">
                          <span>Veo 原始提示词 (English)</span>
                          <Copy className="w-3 h-3 cursor-pointer hover:text-white" />
                        </label>
                        <p className="font-mono text-purple-300 text-xs leading-relaxed opacity-80">
                          {selectedConcept.promptForVeo}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Global CSS for simplistic animations */}
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
}