import React from 'react';
import { StoryScene, Choice } from '../types';

interface DialogOverlayProps {
  scene: StoryScene;
  currentLineIndex: number;
  onNext: () => void;
  onChoice: (choice: Choice) => void;
}

const DialogOverlay: React.FC<DialogOverlayProps> = ({ scene, currentLineIndex, onNext, onChoice }) => {
  const line = scene.lines[currentLineIndex];
  const isLastLine = currentLineIndex === scene.lines.length - 1;
  const showChoices = isLastLine && scene.choices && scene.choices.length > 0;

  return (
    <div className="absolute bottom-2 left-2 right-2 z-50 pointer-events-auto">
      <div className="bg-white border-4 border-blue-900 rounded-lg p-4 shadow-xl">
        
        {/* Speaker Name Tag */}
        <div className="absolute -top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded border-2 border-white font-bold text-xs uppercase tracking-wider pixel-font">
          {line.speaker}
        </div>

        {/* Text Content */}
        <div className="mt-2 text-gray-800 font-medium text-sm md:text-base leading-relaxed h-16">
          {line.text}
        </div>

        {/* Indicator or Choices */}
        <div className="mt-2 flex justify-end">
          {showChoices ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full">
              {scene.choices!.map((choice, idx) => (
                <button
                  key={idx}
                  onClick={() => onChoice(choice)}
                  className="bg-yellow-100 hover:bg-yellow-200 border-2 border-yellow-500 text-yellow-900 px-4 py-2 rounded font-bold text-sm text-left transition-colors"
                >
                  ▶ {choice.text}
                </button>
              ))}
            </div>
          ) : (
            <button 
              onClick={onNext}
              className="animate-bounce bg-blue-100 text-blue-800 rounded-full p-1 hover:bg-blue-200"
            >
              ▼
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DialogOverlay;