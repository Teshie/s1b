import React, { useEffect, useState, useRef } from 'react';

interface BingoNumbersProps {
  calledNumbers: number[];
  timeLeft?: number;
}

const CurrentCall: React.FC<BingoNumbersProps> = ({ calledNumbers, timeLeft }) => {
  const [isUserInteracted, setIsUserInteracted] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  
  const currentCall = calledNumbers?.slice(-1)[0];
  const lastFour = calledNumbers?.slice(-4);

  // Map numbers to Bingo letters
  function getLetter(number: number) {
    if (number >= 1 && number <= 15) return 'B';
    if (number >= 16 && number <= 30) return 'I';
    if (number >= 31 && number <= 45) return 'N';
    if (number >= 46 && number <= 60) return 'G';
    if (number >= 61 && number <= 75) return 'O';
    return '0';
  }

  // Play number sound using Web Audio API
  const playNumberAudio = async (num: number) => {
    if (!audioContextRef.current) return;
    
    const letter = getLetter(num).toLowerCase();
    try {
      const response = await fetch(`/voice/${letter}${num}.mp3`);
      const audioData = await response.arrayBuffer();
      const audioBuffer = await audioContextRef.current.decodeAudioData(audioData);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.start(0);
    } catch (error) {
      console.error(`Failed to play audio for ${num}:`, error);
    }
  };

  // Initialize the audio context after user interaction
  const handlePlayButtonClick = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext)();
    }
    setIsUserInteracted(true);  // Enable autoplay after user clicks the play button
  };

  // Play audio when a new number is called
  useEffect(() => {
    if (isUserInteracted && currentCall !== undefined) {
      playNumberAudio(currentCall);
    }
  }, [currentCall, isUserInteracted]);

  return (
    <div className="w-full text-sm text-center mb-4">
      {/* Play Button */}
      {!isUserInteracted && (
        <button
          onClick={handlePlayButtonClick}
          className="mb-4 p-2 bg-blue-500 text-white rounded"
        >
          Play
        </button>
      )}

      <div className="p-2 status rounded-lg flex justify-between items-center text-sm font-bold mb-2">
        <p>{timeLeft === 0 ? "Status" : "Countdown"}</p>
        <p className="text-sm font-bold text-white">{timeLeft !== null ? timeLeft : "Wait"}</p>
      </div>

      <div className="p-2 current current-text text-blue-600 font-bold rounded-lg flex justify-around items-center text-sm font-bold mb-2 relative">
        <p>Current Call</p>
        <div className="status relative w-12 h-12 rounded-full p-3 text-2xl text-center items-center flex justify-center font-bold text-white bg-blue-600">
          <div className="absolute inset-0 -m-2.5 rounded-full status flex justify-center items-center">
            <span>{getLetter(currentCall)}-{currentCall}</span>
          </div>
        </div>
      </div>

      <div className="flex text-four flex-row-reverse justify-center items-center h-10 p-1 rounded-lg">
        {lastFour.map((number) => (
          <p
            key={number}
            className="mx-1 header rounded-full text-center w-10 h-full flex justify-center items-center rounded-full text-white"
          >
            {getLetter(number)}-{number}
          </p>
        ))}
      </div>
    </div>
  );
};

export default CurrentCall;
