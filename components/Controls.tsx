import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

interface ControlsProps {
  onMoveStart: (key: string) => void;
  onMoveEnd: (key: string) => void;
  onMenu: () => void;
}

const Controls: React.FC<ControlsProps> = ({ onMoveStart, onMoveEnd, onMenu }) => {
  const btnClass =
    "w-14 h-14 bg-gray-800 rounded-full flex items-center justify-center text-white active:bg-gray-600 shadow-[0_4px_0_rgb(55,65,81)] active:shadow-none active:translate-y-1 border-2 border-gray-600 select-none touch-none transition-all";

  const actionBtnClass =
    "w-16 h-16 rounded-full flex items-center justify-center text-white shadow-[0_4px_0_rgba(0,0,0,0.5)] active:shadow-none active:translate-y-1 border-2 border-white/20 select-none touch-none font-black text-xl pixel-font";

  // Simulate key events for the GameCanvas
  const triggerKey = (key: string, type: 'down' | 'up') => {
    const event = new KeyboardEvent(type === 'down' ? 'keydown' : 'keyup', { key });
    window.dispatchEvent(event);

    // Call optional move handlers if provided
    if (type === 'down') onMoveStart?.(key);
    if (type === 'up') onMoveEnd?.(key);
  };

  return (
    <div className="mt-4 flex flex-col items-center gap-6 select-none touch-none w-full max-w-sm px-4">
      {/* D-Pad & A/B Buttons */}
      <div className="flex justify-between w-full items-center">
        {/* D-Pad */}
        <div className="grid grid-cols-3 gap-1">
          <div />
          <button
            className={btnClass}
            onMouseDown={() => triggerKey('ArrowUp', 'down')}
            onMouseUp={() => triggerKey('ArrowUp', 'up')}
            onMouseLeave={() => triggerKey('ArrowUp', 'up')}
            onTouchStart={(e) => { e.preventDefault(); triggerKey('ArrowUp', 'down'); }}
            onTouchEnd={(e) => { e.preventDefault(); triggerKey('ArrowUp', 'up'); }}
          >
            <ArrowUp size={24} />
          </button>
          <div />

          <button
            className={btnClass}
            onMouseDown={() => triggerKey('ArrowLeft', 'down')}
            onMouseUp={() => triggerKey('ArrowLeft', 'up')}
            onMouseLeave={() => triggerKey('ArrowLeft', 'up')}
            onTouchStart={(e) => { e.preventDefault(); triggerKey('ArrowLeft', 'down'); }}
            onTouchEnd={(e) => { e.preventDefault(); triggerKey('ArrowLeft', 'up'); }}
          >
            <ArrowLeft size={24} />
          </button>

          <div className="w-14 h-14 bg-gray-900/50 rounded-full flex items-center justify-center">
            <div className="w-3 h-3 bg-gray-700 rounded-full"></div>
          </div>

          <button
            className={btnClass}
            onMouseDown={() => triggerKey('ArrowRight', 'down')}
            onMouseUp={() => triggerKey('ArrowRight', 'up')}
            onMouseLeave={() => triggerKey('ArrowRight', 'up')}
            onTouchStart={(e) => { e.preventDefault(); triggerKey('ArrowRight', 'down'); }}
            onTouchEnd={(e) => { e.preventDefault(); triggerKey('ArrowRight', 'up'); }}
          >
            <ArrowRight size={24} />
          </button>

          <div />
          <button
            className={btnClass}
            onMouseDown={() => triggerKey('ArrowDown', 'down')}
            onMouseUp={() => triggerKey('ArrowDown', 'up')}
            onMouseLeave={() => triggerKey('ArrowDown', 'up')}
            onTouchStart={(e) => { e.preventDefault(); triggerKey('ArrowDown', 'down'); }}
            onTouchEnd={(e) => { e.preventDefault(); triggerKey('ArrowDown', 'up'); }}
          >
            <ArrowDown size={24} />
          </button>
          <div />
        </div>

        {/* A/B Buttons */}
        <div className="flex gap-4 items-end transform translate-y-4">
          {/* B Button (Cancel/Back) */}
          <button
            className={`${actionBtnClass} bg-red-600 active:bg-red-700 mt-8`}
            onClick={() => triggerKey('Escape', 'down')}
          >
            B
          </button>

          {/* A Button (Confirm/Interact) */}
          <button
            className={`${actionBtnClass} bg-green-600 active:bg-green-700 mb-8`}
            onClick={() => triggerKey('Enter', 'down')}
          >
            A
          </button>
        </div>
      </div>

      {/* Menu Button */}
      <div className="flex gap-4">
        <button
          onClick={onMenu}
          className="px-8 py-2 bg-gray-700 text-gray-300 rounded-full font-bold border-b-4 border-gray-900 active:border-b-0 active:translate-y-1 pixel-font text-[10px] tracking-widest"
        >
          MENU
        </button>
      </div>
    </div>
  );
};

export default Controls;
