import React, { useState } from 'react';
import { PokedexEntry } from '../types';
import { X } from 'lucide-react';

interface PokedexScreenProps {
  pokedex: Record<string, PokedexEntry>;
  onClose: () => void;
}

const PokedexScreen: React.FC<PokedexScreenProps> = ({ pokedex, onClose }) => {
  const entries = Object.values(pokedex).sort((a, b) => a.name.localeCompare(b.name));
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const selectedEntry = entries[selectedIndex];

  if (entries.length === 0) {
      return (
          <div className="absolute inset-0 bg-red-700 z-50 flex flex-col items-center justify-center text-white p-8">
              <h2 className="text-3xl font-bold mb-4 pixel-font">POKÉDEX</h2>
              <p className="mb-8">No data found.</p>
              <button onClick={onClose} className="px-6 py-2 bg-gray-800 rounded border-2 border-white">CLOSE</button>
          </div>
      )
  }

  return (
    <div className="absolute inset-0 bg-red-600 z-50 flex flex-col text-white overflow-hidden">
      {/* Header */}
      <div className="bg-red-700 p-4 border-b-4 border-red-900 flex justify-between items-center shadow-lg shrink-0">
        <h2 className="text-xl md:text-2xl font-bold pixel-font tracking-wider">POKÉDEX</h2>
        <button onClick={onClose} className="p-2 hover:bg-red-800 rounded-full transition-colors">
            <X size={24} />
        </button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* List (Left Side) */}
        <div className="w-full md:w-1/3 bg-gray-800 border-r-4 border-red-900 overflow-y-auto p-2">
            {entries.map((entry, index) => (
                <div 
                    key={entry.id}
                    onClick={() => setSelectedIndex(index)}
                    className={`p-3 mb-2 rounded cursor-pointer flex items-center gap-3 transition-all border-2
                        ${selectedIndex === index 
                            ? 'bg-blue-600 border-white translate-x-1' 
                            : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                        }`}
                >
                    <span className="text-xs text-gray-400">#{String(index + 1).padStart(3, '0')}</span>
                    <div className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center border border-gray-500">
                        {entry.sprite.startsWith('http') ? (
                            <img src={entry.sprite} className="w-6 h-6 object-contain pixelated" alt={entry.name} />
                        ) : (
                            <span className="text-lg">{entry.sprite}</span>
                        )}
                    </div>
                    <span className="font-bold">{entry.name}</span>
                    {entry.caughtCount > 0 && <span className="ml-auto text-xs bg-yellow-500 text-black px-1 rounded">✓</span>}
                </div>
            ))}
        </div>

        {/* Details (Right Side) */}
        <div className="flex-1 bg-gray-100 text-gray-900 p-6 flex flex-col items-center overflow-y-auto relative">
            {/* Screen Glare Effect */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none bg-gradient-to-br from-white/10 to-black/5 z-0" />
            
            {/* Main Image */}
            <div className="w-48 h-48 bg-white border-4 border-gray-300 rounded-xl shadow-inner flex items-center justify-center mb-6 relative z-10">
                {selectedEntry.sprite.startsWith('http') ? (
                    <img src={selectedEntry.sprite} className="w-32 h-32 object-contain pixelated animate-[bounce_2s_infinite]" alt={selectedEntry.name} />
                ) : (
                    <span className="text-8xl animate-[bounce_2s_infinite]">{selectedEntry.sprite}</span>
                )}
            </div>

            {/* Info Card */}
            <div className="w-full max-w-md bg-white border-2 border-gray-300 rounded-lg p-6 shadow-md z-10">
                <div className="flex justify-between items-end mb-4 border-b-2 border-gray-200 pb-2">
                    <h1 className="text-3xl font-black uppercase tracking-tight">{selectedEntry.name}</h1>
                    <span className="px-3 py-1 bg-gray-800 text-white text-xs font-bold rounded-full uppercase tracking-widest">
                        {selectedEntry.type}
                    </span>
                </div>

                <div className="space-y-4">
                    <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Description</h4>
                        <p className="text-sm leading-relaxed font-medium text-gray-700">
                            {selectedEntry.description || "No data available."}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-6">
                        <div className="bg-blue-50 p-3 rounded border border-blue-100 text-center">
                            <div className="text-xs text-blue-400 font-bold uppercase">Seen</div>
                            <div className="text-2xl font-black text-blue-600">{selectedEntry.seenCount}</div>
                        </div>
                        <div className="bg-yellow-50 p-3 rounded border border-yellow-100 text-center">
                            <div className="text-xs text-yellow-600 font-bold uppercase">Caught</div>
                            <div className="text-2xl font-black text-yellow-600">{selectedEntry.caughtCount}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default PokedexScreen;
