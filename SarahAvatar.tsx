
import React, { useEffect, useState } from 'react';

interface SarahAvatarProps {
  isSpeaking: boolean;
  isListening: boolean;
}

const SarahAvatar: React.FC<SarahAvatarProps> = ({ isSpeaking, isListening }) => {
  const [waveform, setWaveform] = useState<number[]>(new Array(12).fill(10));

  useEffect(() => {
    let interval: any;
    if (isSpeaking || isListening) {
      interval = setInterval(() => {
        setWaveform(new Array(12).fill(0).map(() => Math.random() * 40 + 10));
      }, 100);
    } else {
      setWaveform(new Array(12).fill(10));
    }
    return () => clearInterval(interval);
  }, [isSpeaking, isListening]);

  return (
    <div className="relative flex flex-col items-center">
      <div className={`w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden border-4 transition-all duration-500 ${
        isSpeaking ? 'border-indigo-500 scale-105 shadow-lg shadow-indigo-200' : 
        isListening ? 'border-green-500 scale-105 shadow-lg shadow-green-200' : 
        'border-white shadow-md'
      }`}>
        <img 
          src="https://picsum.photos/seed/sarah-tutor/400/400" 
          alt="Sarah" 
          className="w-full h-full object-cover"
        />
      </div>

      <div className="h-12 flex items-center space-x-1 mt-6">
        {waveform.map((height, i) => (
          <div 
            key={i} 
            className={`w-1 rounded-full waveform-bar ${
              isSpeaking ? 'bg-indigo-500' : 
              isListening ? 'bg-green-500' : 
              'bg-gray-200'
            }`}
            style={{ height: `${height}px` }}
          />
        ))}
      </div>
      
      <p className={`mt-2 font-medium transition-colors ${
        isSpeaking ? 'text-indigo-600' : 
        isListening ? 'text-green-600' : 
        'text-gray-400'
      }`}>
        {isSpeaking ? 'Sarah is speaking...' : isListening ? 'Listening to you...' : 'Ready'}
      </p>
    </div>
  );
};

export default SarahAvatar;
