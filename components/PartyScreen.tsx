import React from 'react';
import { Pokemon } from '../types';
import { X, ArrowRight, Heart, Zap } from 'lucide-react';

interface PartyScreenProps {
  party: Pokemon[];
  activePokemonId: string;
  onSelect: (pokemon: Pokemon) => void;
  onClose: () => void;
}

const PartyScreen: React.FC<PartyScreenProps> = ({ party, activePokemonId, onSelect, onClose }) => {
  return (
    <div className="absolute inset-0 bg-gray-900 z-50 flex flex-col p-4 overflow-hidden">
      <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
        <h2 className="text-2xl font-bold text-yellow-400 pixel-font">POKÉMON PARTY</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-white">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        {party.length === 0 ? (
          <div className="text-center text-gray-500 mt-10">
            No Pokémon in your party yet!
          </div>
        ) : (
          party.map((pokemon) => (
            <div 
              key={pokemon.id}
              onClick={() => onSelect(pokemon)}
              className={`
                relative p-3 rounded-lg border-2 cursor-pointer transition-all transform hover:scale-[1.02] active:scale-95
                ${pokemon.id === activePokemonId 
                  ? 'bg-blue-900/50 border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
                  : 'bg-gray-800 border-gray-600 hover:border-gray-400'}
              `}
            >
              <div className="flex items-center gap-4">
                {/* Sprite */}
                <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center text-3xl border border-gray-500 overflow-hidden shrink-0">
                  {pokemon.sprite.startsWith('http') ? (
                    <img src={pokemon.sprite} alt={pokemon.name} className="w-full h-full object-cover pixelated" />
                  ) : pokemon.sprite}
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg text-white">{pokemon.name}</h3>
                    <span className="text-xs font-mono text-yellow-500 bg-yellow-900/30 px-1.5 py-0.5 rounded">
                      Lv.{pokemon.level}
                    </span>
                  </div>
                  
                  {/* HP Bar */}
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] text-gray-400 mb-0.5 font-mono">
                      <span>HP</span>
                      <span>{pokemon.hp}/{pokemon.maxHp}</span>
                    </div>
                    <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          (pokemon.hp / pokemon.maxHp) > 0.5 ? 'bg-green-500' : 
                          (pokemon.hp / pokemon.maxHp) > 0.2 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${(pokemon.hp / pokemon.maxHp) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Active Indicator */}
                {pokemon.id === activePokemonId && (
                  <div className="absolute top-2 right-2">
                    <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                      ACTIVE
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 text-center text-xs text-gray-500">
        Click a Pokémon to summon it as your partner.
      </div>
    </div>
  );
};

export default PartyScreen;
