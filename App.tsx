
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { CoachConfig, Message, WorkoutStats } from './types';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      text: "Protocol initialized. FitSyn Elite is active. I am monitoring your biomechanical trends and nutritional synergy. How shall we optimize your performance today?", 
      timestamp: new Date() 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isButtonActive, setIsButtonActive] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const [config, setConfig] = useState<CoachConfig>({
    intensity: 'High',
    style: 'Technical',
    useSearch: true,
    generateVisuals: true,
    modelType: 'flash' 
  });
  
  const [stats, setStats] = useState<WorkoutStats>({
    duration: 0,
    calories: 0,
    heartRate: 72,
    totalVolume: 0,
    intensityScore: 0
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, streamingText]);

  useEffect(() => {
    const timer = setInterval(() => {
      setStats(prev => {
        const hRBase = isTyping ? 94 : 70;
        const newHR = hRBase + Math.floor(Math.random() * 10);
        return {
          ...prev,
          duration: prev.duration + 1,
          heartRate: newHR,
          intensityScore: Math.min(100, Math.max(0, prev.intensityScore + (isTyping ? 0.4 : -0.1)))
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isTyping]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleSendMessage = async (userText: string = input) => {
    const textToSend = userText || input;
    if (!textToSend.trim() || isTyping) return;

    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      setError("API_KEY is missing. Please add it to your Vercel Environment Variables.");
      return;
    }

    setIsButtonActive(true);
    setTimeout(() => setIsButtonActive(false), 300);

    const userMsg: Message = { 
      role: 'user', 
      text: textToSend, 
      timestamp: new Date(),
      isPending: true 
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    setStreamingText('');
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: apiKey });
      const isVisualRequest = textToSend.toLowerCase().match(/(show me|visualize|diagram|demonstrate|what does.*look like|generate.*image|anatomical)/);

      if (isVisualRequest) {
        const imgResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { 
            parts: [{ 
              text: `Hyper-professional fitness instruction visualization of: ${textToSend}. 
              Focus on anatomical precision, elite athlete form, cinematic lighting, dark technical background. High resolution 4k.` 
            }] 
          },
          config: { imageConfig: { aspectRatio: "16:9" } }
        });

        let imageUrl = '';
        let coachText = "";
        for (const part of imgResponse.candidates[0].content.parts) {
          if (part.inlineData) imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          else if (part.text) coachText = part.text;
        }

        setMessages(prev => {
          const newMsgs = [...prev];
          const lastUser = newMsgs.filter(m => m.role === 'user').pop();
          if (lastUser) lastUser.isPending = false;
          return [...newMsgs, { role: 'model', text: coachText || "Visualization cycle complete.", imageUrl, timestamp: new Date() }];
        });
      } else {
        const result = await ai.models.generateContentStream({
          model: 'gemini-3-flash-preview', 
          contents: [{ role: 'user', parts: [{ text: textToSend }] }],
          config: {
            systemInstruction: `You are FitSyn Elite, a world-class AI fitness coach. 
            Tone: ${config.style}. Target Intensity: ${config.intensity}. 
            Provide concise, high-impact, professional responses. Use technical terminology.`,
            tools: config.useSearch ? [{ googleSearch: {} }] : [],
          }
        });

        let accumulatedText = '';
        let groundingLinks: { title: string; uri: string }[] = [];

        for await (const chunk of result) {
          const text = chunk.text || "";
          accumulatedText += text;
          setStreamingText(accumulatedText);
          
          const chunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
          if (chunks) {
            chunks.forEach((c: any) => {
              if (c.web) groundingLinks.push({ title: c.web.title, uri: c.web.uri });
            });
          }
        }

        setMessages(prev => {
          const newMsgs = [...prev];
          const lastUser = newMsgs.filter(m => m.role === 'user').pop();
          if (lastUser) lastUser.isPending = false;
          return [...newMsgs, { 
            role: 'model', 
            text: accumulatedText, 
            groundingLinks: groundingLinks.length > 0 ? groundingLinks : undefined, 
            timestamp: new Date() 
          }];
        });
        setStreamingText('');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while connecting to the AI engine.");
    } finally {
      setIsTyping(false);
    }
  };

  const quickActions = [
    { label: "High-Intensity Blast", icon: "fa-bolt-lightning" },
    { label: "Macro Optimization", icon: "fa-dna" },
    { label: "Biomechanic Check", icon: "fa-microscope" },
    { label: "Recovery Protocol", icon: "fa-battery-full" }
  ];

  return (
    <div className="flex h-screen bg-[#050505] text-zinc-100 overflow-hidden font-sans">
      <aside className="w-80 border-r border-white/5 bg-zinc-950/80 backdrop-blur-3xl flex flex-col hidden lg:flex shadow-2xl relative z-10">
        <div className="h-20 flex items-center px-8 border-b border-white/5 gap-3">
          <div className="w-10 h-10 bg-green-500 rounded-2xl flex items-center justify-center border border-green-400/30">
            <i className="fas fa-wave-square text-black text-sm"></i>
          </div>
          <div>
            <h1 className="text-sm font-black tracking-[0.5em] uppercase text-white leading-none">FitSyn</h1>
            <p className="text-[7px] font-black text-zinc-600 uppercase tracking-widest mt-1.5">Elite Synergy v5.0</p>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <Dashboard stats={stats} onUpdate={setStats} />
          <div className="px-5 py-4">
             <div className="h-px bg-white/5 mb-6"></div>
             <Settings config={config} onChange={setConfig} />
          </div>
        </div>

        <div className="p-6 border-t border-white/5 bg-black/40">
          <div className="flex items-center gap-3 mb-2">
             <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]"></div>
             <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">CORE ENGINE - GEMINI</span>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative bg-[#050505]">
        <div className="absolute top-[-15%] left-[-15%] w-[50%] h-[50%] bg-green-500/10 rounded-full blur-[180px] pointer-events-none animate-pulse"></div>

        <div className="flex-1 overflow-y-auto px-6 lg:px-24 py-12 space-y-12 scrollbar-hide">
          {error && (
            <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-[2rem] text-red-400 text-xs font-bold uppercase tracking-widest flex items-center gap-4 animate-message">
              <i className="fas fa-triangle-exclamation"></i>
              {error}
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} group animate-message`}>
              <div className="max-w-[85%] lg:max-w-[80%] space-y-3">
                <div className={`p-8 rounded-[3rem] text-sm leading-relaxed shadow-2xl transition-all border relative ${
                  m.role === 'user' 
                    ? 'bg-zinc-100 text-black font-semibold rounded-tr-none' 
                    : 'bg-zinc-900/40 backdrop-blur-md border-white/10 text-zinc-200 rounded-tl-none'
                }`}>
                  {m.text.split('\n').map((line, li) => (
                    <p key={li} className="mb-4 last:mb-0">{line.trim()}</p>
                  ))}
                  
                  {m.imageUrl && (
                    <div className="mt-8 rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl relative">
                      <img src={m.imageUrl} alt="AI Visual" className="w-full object-cover" />
                    </div>
                  )}
                </div>
                
                <div className={`flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] ${m.role === 'user' ? 'flex-row-reverse text-zinc-700' : 'text-zinc-600'}`}>
                  <span className={m.role === 'model' ? 'text-green-500' : ''}>{m.role === 'user' ? 'Athlete' : 'FitSyn Engine'}</span>
                  <span>{m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            </div>
          ))}

          {streamingText && (
            <div className="flex justify-start animate-message">
              <div className="max-w-[85%] lg:max-w-[80%] p-8 rounded-[3rem] bg-zinc-900/40 backdrop-blur-md border border-white/10 text-zinc-200 rounded-tl-none shadow-2xl">
                {streamingText.split('\n').map((line, li) => (
                    <p key={li} className="mb-4 last:mb-0">{line.trim()}</p>
                ))}
                <span className="inline-block w-2 h-5 bg-green-500 ml-2 animate-pulse rounded-sm"></span>
              </div>
            </div>
          )}

          {isTyping && !streamingText && (
            <div className="flex justify-start animate-message">
              <div className="bg-zinc-900/60 backdrop-blur-2xl border border-green-500/20 px-10 py-7 rounded-[2.5rem] flex items-center gap-8 shadow-2xl sending-glow">
                <span className="text-[11px] font-black text-zinc-400 uppercase tracking-[0.5em]">Synchronizing Response...</span>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        <div className="p-10 lg:px-24 bg-gradient-to-t from-[#050505] to-transparent relative z-20">
          {!isTyping && messages.length < 5 && (
            <div className="flex flex-wrap gap-3 mb-10 justify-center animate-message">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(action.label)}
                  className="px-7 py-3.5 bg-zinc-900/50 border border-white/10 hover:border-green-500/50 rounded-full text-[10px] font-black text-zinc-500 hover:text-green-400 transition-all"
                >
                  <i className={`fas ${action.icon} mr-3`}></i>
                  {action.label}
                </button>
              ))}
            </div>
          )}

          <div className="max-w-4xl mx-auto relative group">
            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="relative flex items-center">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Initialize Performance Logic..."
                className="w-full bg-zinc-900/90 backdrop-blur-3xl border border-white/10 rounded-[3rem] py-8 pl-14 pr-32 text-sm font-semibold focus:outline-none focus:border-green-500/40 transition-all shadow-2xl text-white"
              />
              <button 
                type="submit"
                disabled={!input.trim() || isTyping}
                className={`absolute right-5 w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-black shadow-lg ${isButtonActive ? 'animate-send-ping' : ''}`}
              >
                <i className="fas fa-arrow-up text-2xl"></i>
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

const StatusBadge = ({ icon, label }: any) => (
  <div className="flex items-center gap-3.5 text-[10px] font-black text-zinc-700 uppercase tracking-[0.2em]">
    <i className={`fas ${icon}`}></i>
    {label}
  </div>
);

export default App;
