import { useEffect, useState } from "react";

export function StartupScreen() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const phases = [
      { delay: 0, phase: 0 },    // Initial state
      { delay: 300, phase: 1 },  // Logo appears
      { delay: 800, phase: 2 },  // Text appears
      { delay: 1500, phase: 3 }, // Loading animation
    ];

    phases.forEach(({ delay, phase }) => {
      setTimeout(() => setPhase(phase), delay);
    });
  }, []);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center z-50">
      <div className="text-center text-white relative">
        {/* Cute animated logo with floating effect */}
        <div className={`mb-8 transition-all duration-1000 transform ${
          phase >= 1 
            ? 'translate-y-0 opacity-100 scale-100' 
            : 'translate-y-8 opacity-0 scale-75'
        }`}>
          <div className="relative">
            {/* Outer glow ring */}
            <div className={`absolute inset-0 w-32 h-32 mx-auto rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 opacity-30 ${
              phase >= 1 ? 'animate-pulse' : ''
            }`}></div>
            
            {/* Main logo container */}
            <div className="relative w-28 h-28 mx-auto bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/40 shadow-2xl">
              {/* Cute brain with sparkles */}
              <div className="relative">
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C8 2 5 5 5 9c0 1.74.5 3.37 1.41 4.84.91 1.47 2.2 2.75 3.59 3.66L12 19l2-1.5c1.39-.91 2.68-2.19 3.59-3.66C18.5 12.37 19 10.74 19 9c0-4-3-7-7-7zm0 2c2.76 0 5 2.24 5 5 0 1.26-.36 2.47-1.03 3.5-.67 1.03-1.6 1.94-2.65 2.64L12 16.14l-1.32-1c-1.05-.7-1.98-1.61-2.65-2.64C7.36 11.47 7 10.26 7 9c0-2.76 2.24-5 5-5z"/>
                  <circle cx="9" cy="8" r="1"/>
                  <circle cx="15" cy="8" r="1"/>
                  <path d="M10 11h4v1h-4z"/>
                </svg>
                
                {/* Floating sparkles */}
                <div className={`absolute -top-2 -right-2 w-3 h-3 bg-yellow-300 rounded-full ${
                  phase >= 1 ? 'animate-ping' : ''
                }`}></div>
                <div className={`absolute -bottom-1 -left-2 w-2 h-2 bg-pink-300 rounded-full ${
                  phase >= 1 ? 'animate-pulse' : ''
                }`} style={{ animationDelay: '0.5s' }}></div>
                <div className={`absolute top-1 -left-3 w-2 h-2 bg-blue-300 rounded-full ${
                  phase >= 1 ? 'animate-bounce' : ''
                }`} style={{ animationDelay: '0.8s' }}></div>
              </div>
            </div>
            
            {/* Floating animation effect */}
            <div className={`absolute inset-0 w-28 h-28 mx-auto rounded-full border-4 border-white/20 ${
              phase >= 1 ? 'animate-spin' : ''
            }`} style={{ animationDuration: '8s' }}></div>
          </div>
        </div>
        
        {/* App name with cute typewriter effect */}
        <div className={`transition-all duration-800 ${
          phase >= 2 
            ? 'translate-y-0 opacity-100' 
            : 'translate-y-4 opacity-0'
        }`}>
          <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent">
            ABSA
          </h1>
          <div className="flex items-center justify-center mb-6">
            <span className="text-xl opacity-90 mr-2">AI-Based Study Assistant</span>
            <div className={`w-2 h-6 bg-white ${phase >= 2 ? 'animate-pulse' : ''}`}></div>
          </div>
        </div>
        
        {/* Cute loading animation with emoji-like dots */}
        <div className={`transition-all duration-500 ${
          phase >= 3 
            ? 'translate-y-0 opacity-100' 
            : 'translate-y-4 opacity-0'
        }`}>
          <div className="flex justify-center items-center space-x-3 mb-4">
            <div className="w-4 h-4 bg-gradient-to-r from-pink-400 to-pink-500 rounded-full animate-bounce"></div>
            <div className="w-4 h-4 bg-gradient-to-r from-purple-400 to-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-4 h-4 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
          </div>
          <p className="text-sm opacity-75 animate-pulse">Getting your study space ready...</p>
        </div>
        
        {/* Background decoration */}
        <div className="absolute -z-10 inset-0 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`absolute w-32 h-32 bg-white/5 rounded-full ${
                phase >= 1 ? 'animate-pulse' : ''
              }`}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.5}s`,
                animationDuration: `${4 + Math.random() * 4}s`,
              }}
            />
          ))}
        </div>
      </div>
      

    </div>
  );
}
