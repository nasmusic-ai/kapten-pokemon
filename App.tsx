import React, { useState, useEffect, useMemo } from 'react';
import GameCanvas from './components/GameCanvas';
import BattleScreen from './components/BattleScreen';
import Controls from './components/Controls';
import DialogOverlay from './components/DialogOverlay';
import PokedexScreen from './components/PokedexScreen';
import PartyScreen from './components/PartyScreen';
import { GameMode, Position, Direction, Pokemon, StoryScene, Choice, NPC, Inventory, PokedexEntry } from './types';
import { INITIAL_PLAYER_POKEMON, WILD_POKEMON_TEMPLATES, MAPS, STORY_SCENES, BGM_TRACKS, MAP_BGM } from './constants';
import { generateWildEncounterDescription, generatePokedexDescription } from './services/gemini';
import { audioService } from './services/audio';
import { Sparkles, MapPin, BookOpen, Save, Upload, X, Play, Smartphone, Users, Volume2, VolumeX } from 'lucide-react';

const App: React.FC = () => {
  /* ---------------- GAME STATE ---------------- */
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.DIALOG);
  const [playerPos, setPlayerPos] = useState<Position>({ x: 2, y: 3 });
  const [direction, setDirection] = useState<Direction>('DOWN');
  const [isMoving, setIsMoving] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const [currentMapId, setCurrentMapId] = useState<string>('bedroom');

  const [activeSceneId, setActiveSceneId] = useState<string | null>('intro_01');
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [currentQuest, setCurrentQuest] = useState("Wake up!");

  const [playerPokemon, setPlayerPokemon] = useState<Pokemon>(INITIAL_PLAYER_POKEMON);
  const [party, setParty] = useState<Pokemon[]>([INITIAL_PLAYER_POKEMON]); // Initialize with starter
  const [inventory, setInventory] = useState<Inventory>({ 'Potion': 5, 'Pokeball': 5 });
  const [activeEnemy, setActiveEnemy] = useState<Pokemon | null>(null);
  const [pokedex, setPokedex] = useState<Record<string, PokedexEntry>>({});

  const [notification, setNotification] = useState<string | null>(null);
  const [transitionMode, setTransitionMode] = useState<'hidden' | 'encounter-flash' | 'scene-fade'>('hidden');

  /* ---------------- AUDIO ---------------- */
  useEffect(() => {
    if (gameMode === GameMode.BATTLE) {
      audioService.playBgm(BGM_TRACKS['battle']);
    } else if (gameMode === GameMode.ROAMING || gameMode === GameMode.DIALOG) {
      const trackKey = MAP_BGM[currentMapId] || 'town';
      // @ts-ignore
      const trackUrl = BGM_TRACKS[trackKey] || BGM_TRACKS['town'];
      audioService.playBgm(trackUrl);
    }
  }, [gameMode, currentMapId]);

  const toggleMute = () => {
    const muted = audioService.toggleMute();
    setIsMuted(muted);
  };

  /* ---------------- MEMOIZED MAP & SCENE ---------------- */
  const currentMap = useMemo(() => MAPS[currentMapId], [currentMapId]);
  const activeScene = useMemo(() => activeSceneId ? STORY_SCENES[activeSceneId] : null, [activeSceneId]);

  /* ---------------- HELPERS ---------------- */
  const showNotification = (msg: string, duration = 3000) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), duration);
  };

  const triggerTransition = (mode: 'scene-fade' | 'encounter-flash', duration: number, callback?: () => void) => {
    setTransitionMode(mode);
    setTimeout(() => {
      if (callback) callback();
      setTransitionMode('hidden');
    }, duration);
  };

  const getHealthColor = (current: number, max: number) => {
    const percentage = (current / max) * 100;
    if (percentage > 50) return 'bg-green-500';
    if (percentage > 20) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  /* ---------------- SAVE / LOAD ---------------- */
  const saveGame = () => {
    const gameState = {
      playerPos,
      currentMapId,
      playerPokemon,
      party,
      inventory,
      currentQuest,
      activeSceneId,
      gameMode: GameMode.ROAMING,
      direction,
      pokedex
    };
    localStorage.setItem('kapten_pokemon_save', JSON.stringify(gameState));
    showNotification("Game Saved!");
    setGameMode(GameMode.ROAMING);
  };

  const loadGame = () => {
    const savedData = localStorage.getItem('kapten_pokemon_save');
    if (!savedData) return showNotification("No save data found!");
    try {
      const gameState = JSON.parse(savedData);
      setPlayerPos(gameState.playerPos);
      setCurrentMapId(gameState.currentMapId);
      setPlayerPokemon(gameState.playerPokemon);
      setParty(gameState.party || [gameState.playerPokemon]);
      setInventory(gameState.inventory);
      setCurrentQuest(gameState.currentQuest);
      setActiveSceneId(gameState.activeSceneId);
      setGameMode(gameState.gameMode || GameMode.ROAMING);
      setDirection(gameState.direction);
      if (gameState.pokedex) setPokedex(gameState.pokedex);
      showNotification("Game Loaded!");
    } catch (e) {
      console.error("Failed to load save", e);
      showNotification("Save file corrupted!");
    }
  };

  const toggleMenu = () => setGameMode(prev => prev === GameMode.MENU ? GameMode.ROAMING : GameMode.MENU);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'm') toggleMenu();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  /* ---------------- DIALOGUE ---------------- */
  const startScene = (sceneId: string) => {
    setActiveSceneId(sceneId);
    setCurrentLineIndex(0);
    setGameMode(GameMode.DIALOG);
  };

  const handleNextLine = () => {
    if (!activeScene) return;
    if (currentLineIndex < (activeScene.lines.length - 1)) {
      setCurrentLineIndex(prev => prev + 1);
    } else {
      if (!activeScene.choices?.length) finishScene(activeScene);
    }
  };

  const handleChoice = (choice: Choice) => {
    if (!activeScene) return;
    if (choice.effect === 'GIVE_POKEMON') {
      const isPikachu = choice.text.includes("Pikachu");
      const newPokemon: Pokemon = {
        id: 'starter',
        name: isPikachu ? 'Pikachu' : 'Charmander',
        sprite: isPikachu
          ? 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png'
          : 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png',
        level: 5,
        hp: 20, maxHp: 20, exp: 0, maxExp: 50, type: isPikachu ? 'Electric' : 'Fire',
        moves: isPikachu
          ? [{ name: 'Thundershock', power: 40, type: 'Electric', accuracy: 1 }]
          : [{ name: 'Ember', power: 40, type: 'Fire', accuracy: 1 }]
      };
      setPlayerPokemon(newPokemon);
      setParty([newPokemon]);
      showNotification(`Received ${newPokemon.name}!`);
    }
    finishScene(activeScene, choice.nextSceneId);
  };

  const finishScene = (scene: StoryScene, overrideNextId?: string) => {
    if (scene.questUpdate) showNotification(`Quest Updated: ${scene.questUpdate}`);
    const nextId = overrideNextId || scene.nextSceneId;
    if (scene.triggerBattle) handleTriggerRivalBattle();
    else if (nextId) startScene(nextId);
    else setGameMode(GameMode.ROAMING);
  };

  const handleInteract = (npc: NPC) => {
    if (npc.dialogueId) startScene(npc.dialogueId);
    else showNotification(`${npc.name} says hello!`, 1000);
  };

  /* ---------------- MAP & WARP ---------------- */
  const handleWarp = (targetMapId: string, targetPos: Position) => {
    setGameMode(GameMode.TRANSITION);
    setIsMoving(false);
    triggerTransition('scene-fade', 500, () => {
      setCurrentMapId(targetMapId);
      setPlayerPos(targetPos);
      setDirection('DOWN');
      setGameMode(GameMode.ROAMING);
      showNotification(`Entered ${MAPS[targetMapId].name}`);
    });
  };

  /* ---------------- POKEDEX ---------------- */
  const registerPokedexEntry = async (pokemon: Pokemon) => {
    setPokedex(prev => {
      const existing = prev[pokemon.name];
      if (existing) return { ...prev, [pokemon.name]: { ...existing, seenCount: existing.seenCount + 1 } };
      return {
        ...prev,
        [pokemon.name]: { id: pokemon.name, name: pokemon.name, sprite: pokemon.sprite, type: pokemon.type, description: "Analyzing...", seenCount: 1, caughtCount: 0 }
      };
    });
    if (!pokedex[pokemon.name]?.description || pokedex[pokemon.name]?.description === "Analyzing...") {
      const desc = await generatePokedexDescription(pokemon.name);
      setPokedex(prev => ({ ...prev, [pokemon.name]: { ...prev[pokemon.name], description: desc } }));
    }
  };

  /* ---------------- WILD ENCOUNTER ---------------- */
  const handleEncounter = async () => {
    setIsMoving(false);
    triggerTransition('encounter-flash', 1600, async () => {
      const template = WILD_POKEMON_TEMPLATES[Math.floor(Math.random() * WILD_POKEMON_TEMPLATES.length)];
      const level = Math.max(1, playerPokemon.level + Math.floor(Math.random() * 3) - 1);
      const hp = 15 + (level * 3);
      const enemy: Pokemon = {
        id: `wild-${Date.now()}`,
        name: template.name || 'Unknown',
        sprite: template.sprite || '❓',
        level,
        hp, maxHp: hp,
        type: template.type || 'Normal',
        exp: 0, maxExp: 0,
        moves: [
          { name: 'Tackle', power: 10, type: 'Normal', accuracy: 1 },
          { name: 'Scratch', power: 12, type: 'Normal', accuracy: 0.95 }
        ]
      };
      setActiveEnemy(enemy);
      setGameMode(GameMode.BATTLE);
      await registerPokedexEntry(enemy);
      const desc = await generateWildEncounterDescription(enemy.name);
      console.log("Encounter: ", desc);
    });
  };

  /* ---------------- RIVAL BATTLE ---------------- */
  const handleTriggerRivalBattle = () => {
    triggerTransition('encounter-flash', 1600, () => {
      const rivalMon: Pokemon = {
        id: 'rival-1',
        name: 'Areli\'s Squirtle',
        sprite: '🐢',
        level: 5,
        hp: 25, maxHp: 25, exp: 0, maxExp: 0, type: 'Water',
        moves: [{ name: 'Tackle', power: 10, type: 'Normal', accuracy: 1 }]
      };
      setActiveEnemy(rivalMon);
      setGameMode(GameMode.BATTLE);
      registerPokedexEntry(rivalMon);
    });
  };

  /* ---------------- BATTLE END ---------------- */
  const handleBattleEndTransition = (callback: () => void) => {
    triggerTransition('scene-fade', 600, () => {
      callback();
      setGameMode(GameMode.ROAMING);
      setActiveEnemy(null);
      setActiveSceneId(null);
    });
  };

  const handleBattleWin = (xpGained: number) => {
    handleBattleEndTransition(() => {
      let newLevel = playerPokemon.level;
      let newExp = playerPokemon.exp + xpGained;
      let leveledUp = false;
      if (newExp >= playerPokemon.maxExp) { newLevel++; newExp -= playerPokemon.maxExp; leveledUp = true; }

      const updatedPokemon = {
        ...playerPokemon,
        hp: playerPokemon.maxHp + (leveledUp ? 5 : 0), // Heal on level up? Or just increase max? Let's keep current HP logic but increase max
        maxHp: playerPokemon.maxHp + (leveledUp ? 5 : 0),
        level: newLevel,
        exp: newExp,
        maxExp: playerPokemon.maxExp + (leveledUp ? 20 : 0)
      };

      setPlayerPokemon(updatedPokemon);
      // Update party as well
      setParty(prev => prev.map(p => p.id === updatedPokemon.id ? updatedPokemon : p));

      showNotification(leveledUp ? `${playerPokemon.name} grew to Level ${newLevel}!` : `Gained ${xpGained} XP!`);
    });
  };

  const handleBattleLose = () => handleBattleEndTransition(() => {
    showNotification("You fainted! Rushing home...");
    setPlayerPos({ x: 2, y: 3 });
    setCurrentMapId('bedroom');
    const healedPokemon = { ...playerPokemon, hp: playerPokemon.maxHp };
    setPlayerPokemon(healedPokemon);
    setParty(prev => prev.map(p => p.id === healedPokemon.id ? healedPokemon : p));
  });

  const handleCatch = (caughtPokemon: Pokemon) => {
    handleBattleEndTransition(() => {
        setPokedex(prev => ({
            ...prev,
            [caughtPokemon.name]: {
                ...prev[caughtPokemon.name],
                caughtCount: (prev[caughtPokemon.name]?.caughtCount || 0) + 1
            }
        }));
        setParty(prev => [...prev, caughtPokemon]);
        showNotification(`You caught ${caughtPokemon.name}!`);
    });
  };

  const handleSwitchPokemon = (pokemon: Pokemon) => {
    setPlayerPokemon(pokemon);
    showNotification(`Go, ${pokemon.name}!`);
    setGameMode(GameMode.MENU); // Return to menu or roaming?
  };

  const handleRun = () => handleBattleEndTransition(() => showNotification("Got away safely!"));
  const handleConsumeItem = (itemName: string) => setInventory(prev => ({ ...prev, [itemName]: Math.max(0, (prev[itemName] || 0) - 1) }));

  /* ---------------- RENDER ---------------- */
  return (
    <div className="h-[100dvh] w-full bg-neutral-900 flex flex-col items-center py-2 px-2 font-sans text-gray-100 overflow-hidden relative">
      
      {/* Transition Overlay */}
      <div 
        className={`fixed inset-0 z-[100] pointer-events-none transition-opacity duration-500 flex items-center justify-center
          ${transitionMode === 'hidden' ? 'opacity-0' : 'opacity-100'}
          ${transitionMode === 'scene-fade' ? 'bg-black' : ''}
          ${transitionMode === 'encounter-flash' ? 'bg-white animate-[pulse_0.2s_ease-in-out_infinite]' : ''}
        `}
      >
        {transitionMode === 'scene-fade' && gameMode === GameMode.TRANSITION && (
          <h2 className="text-white text-2xl font-bold pixel-font animate-pulse tracking-widest">LOADING...</h2>
        )}
      </div>

      {/* Header */}
      <div className="mb-2 text-center shrink-0 relative w-full max-w-2xl">
        <h1 className="text-xl md:text-3xl font-extrabold text-yellow-400 tracking-tighter drop-shadow-lg pixel-font">
          KAPTEN <span className="text-blue-500">POKEMON</span>
        </h1>
        <button 
          onClick={toggleMute}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
        >
          {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
        </button>
      </div>

      {/* Stats Bar */}
      <div className="w-full max-w-[340px] md:max-w-[528px] bg-gray-800 rounded-lg p-2 mb-2 flex items-center justify-between border-2 border-gray-600 shadow-lg shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-xl border border-gray-500 overflow-hidden">
            {playerPokemon.sprite.startsWith('http') ? (
              <img src={playerPokemon.sprite} alt="P" className="w-full h-full object-cover pixelated" />
            ) : playerPokemon.sprite}
          </div>
          <div>
            <div className="font-bold text-xs">{playerPokemon.name}</div>
            <div className="text-[10px] text-yellow-500">Lvl {playerPokemon.level}</div>
          </div>
        </div>
        <div className="flex flex-col items-end w-32">
          <div className="flex items-center text-xs text-yellow-400 mb-0.5 truncate w-full justify-end">
            <BookOpen className="w-3 h-3 mr-1" />
            {currentQuest}
          </div>
          <div className="flex items-center text-[10px] text-gray-400">
            <MapPin className="w-3 h-3 mr-1" />
            {currentMap.name}
          </div>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="relative shrink-0 w-full max-w-[340px] md:max-w-none flex justify-center">
        <GameCanvas
          playerPos={playerPos}
          setPlayerPos={setPlayerPos}
          direction={direction}
          setDirection={setDirection}
          gameMode={gameMode}
          onEncounter={handleEncounter}
          onWarp={handleWarp}
          onInteract={handleInteract}
          isMoving={isMoving}
          setIsMoving={setIsMoving}
          playerSprite={playerPokemon.sprite}
          currentMap={currentMap}
          allMaps={MAPS}
        />

        {activeScene && gameMode === GameMode.DIALOG && (
          <DialogOverlay
            scene={activeScene}
            currentLineIndex={currentLineIndex}
            onNext={handleNextLine}
            onChoice={handleChoice}
          />
        )}

        {notification && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-3 py-1 rounded shadow-lg z-20 animate-bounce text-xs font-bold whitespace-nowrap border-2 border-white">
            <Sparkles className="inline w-3 h-3 mr-1" />
            {notification}
          </div>
        )}

        {gameMode === GameMode.MENU && (
          <div className="absolute inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-4">
            <div className="bg-gray-800 border-4 border-white rounded-lg p-6 w-full max-w-xs shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-6 text-center pixel-font border-b-2 border-gray-600 pb-4">PAUSED</h2>
              <div className="space-y-3">
                <button onClick={() => setGameMode(GameMode.ROAMING)} className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded border-2 border-gray-500 flex items-center justify-center gap-2 transition-transform active:scale-95">
                  <Play size={20} /> RESUME
                </button>
                <button onClick={() => setGameMode(GameMode.PARTY)} className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-4 rounded border-2 border-green-400 flex items-center justify-center gap-2 transition-transform active:scale-95">
                  <Users size={20} /> POKÉMON
                </button>
                <button onClick={() => setGameMode(GameMode.POKEDEX)} className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-4 rounded border-2 border-red-400 flex items-center justify-center gap-2 transition-transform active:scale-95">
                  <Smartphone size={20} /> POKÉDEX
                </button>
                <button onClick={saveGame} className="w-full bg-blue-700 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded border-2 border-blue-400 flex items-center justify-center gap-2 transition-transform active:scale-95">
                  <Save size={20} /> SAVE GAME
                </button>
                <button onClick={loadGame} className="w-full bg-green-700 hover:bg-green-600 text-white font-bold py-3 px-4 rounded border-2 border-green-400 flex items-center justify-center gap-2 transition-transform active:scale-95">
                  <Upload size={20} /> LOAD GAME
                </button>
                <button onClick={() => setGameMode(GameMode.ROAMING)} className="w-full bg-red-900/50 hover:bg-red-900 text-red-200 font-bold py-3 px-4 rounded border-2 border-red-800 flex items-center justify-center gap-2 mt-4 transition-transform active:scale-95">
                  <X size={20} /> CLOSE
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls for Mobile */}
      <div className="md:hidden mt-auto mb-2 w-full flex justify-center">
        <Controls onMoveStart={() => {}} onMoveEnd={() => {}} onMenu={toggleMenu} />
      </div>

      {/* Desktop Helper */}
      <div className="hidden md:block mt-4 text-center text-gray-500 text-xs">
        Use Arrow Keys to move • Space/Enter to Interact
      </div>

      {/* Pokedex */}
      {gameMode === GameMode.POKEDEX && (
        <PokedexScreen pokedex={pokedex} onClose={() => setGameMode(GameMode.MENU)} />
      )}

      {/* Party Screen */}
      {gameMode === GameMode.PARTY && (
        <PartyScreen 
          party={party} 
          activePokemonId={playerPokemon.id} 
          onSelect={handleSwitchPokemon} 
          onClose={() => setGameMode(GameMode.MENU)} 
        />
      )}

      {/* Battle */}
      {gameMode === GameMode.BATTLE && activeEnemy && (
        <BattleScreen
          playerPokemon={playerPokemon}
          enemyPokemon={activeEnemy}
          inventory={inventory}
          onConsumeItem={handleConsumeItem}
          onRun={handleRun}
          onWin={handleBattleWin}
          onLose={handleBattleLose}
          onCatch={handleCatch}
        />
      )}

    </div>
  );
};

export default App;
