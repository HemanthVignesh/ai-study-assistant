import { useEffect, useState } from "react";

export function StartupScreen() {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
  }, []);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-primary-600 to-secondary-600 flex items-center justify-center z-50">
      <div className="text-center text-white">
        {/* Animated Logo */}
        <div className={`mb-8 transition-all duration-1000 ${animate ? 'animate-bounce' : ''}`}>
          <div className="w-24 h-24 mx-auto bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/30">
            <i className="fas fa-brain text-4xl text-white"></i>
          </div>
        </div>
        
        <h1 className="text-4xl font-bold mb-4 animate-pulse">ABSAaa</h1>
        <p className="text-xl opacity-90 mb-8">AI-Based Study Assistant</p>
        
        {/* Loading Animation */}
        <div className="flex justify-center space-x-2">
          <div className="w-3 h-3 bg-white rounded-full animate-bounce"></div>
          <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  );
}
