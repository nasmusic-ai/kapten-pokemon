import React, { useState, useEffect, useRef } from 'react';
import { Pokemon, Move, LogEntry, Inventory } from '../types';
import { generateBattleCommentary, generateVictoryQuote } from '../services/gemini';
import { Zap, Flame, Droplets, Leaf, Asterisk, Briefcase, Heart, Reply } from 'lucide-react';
import { audioService } from '../services/audio';

interface BattleScreenProps {
  playerPokemon: Pokemon;
  enemyPokemon: Pokemon;
  inventory: Inventory;
  onConsumeItem: (item: string) => void;
  onRun: () => void;
  onWin: (xpGained: number) => void;
  onLose: () => void;
  onCatch: (pokemon: Pokemon) => void;
}

type EffectType = 'electric' | 'fire' | 'water' | 'grass' | 'scratch' | 'physical' | 'heal' | 'catch';

const BattleScreen: React.FC<BattleScreenProps> = ({
  playerPokemon,
  enemyPokemon,
  inventory,
  onConsumeItem,
  onRun,
  onWin,
  onLose,
  onCatch
}) => {

  const [playerHP, setPlayerHP] = useState(playerPokemon.hp);
  const [enemyHP, setEnemyHP] = useState(enemyPokemon.hp);
  const [battleLogs, setBattleLogs] = useState<LogEntry[]>([]);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [battleEnded, setBattleEnded] = useState(false);
  const [isAttacking, setIsAttacking] = useState(false);
  const [showItemMenu, setShowItemMenu] = useState(false);

  // animations
  const [playerAttackAnim, setPlayerAttackAnim] = useState(false);
  const [enemyAttackAnim, setEnemyAttackAnim] = useState(false);

  const [activeEffect, setActiveEffect] = useState<{type:EffectType,target:'player'|'enemy'}|null>(null);
  const [damagePopup,setDamagePopup]=useState<{value:number,target:'player'|'enemy',crit?:boolean}|null>(null);
  const [screenFlash,setScreenFlash]=useState<string|null>(null);
  const [cameraShake,setCameraShake]=useState(false);

  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(()=>{
    logsEndRef.current?.scrollIntoView({behavior:'smooth'});
  },[battleLogs]);

  useEffect(() => {
    audioService.playSfx('battle_start');
  }, []);

  // Handle Input for Menus (B button / Escape support)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            if (showItemMenu) {
                setShowItemMenu(false);
            }
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showItemMenu]);

  const wait=(ms:number)=>new Promise(res=>setTimeout(res,ms));

  const addLog=(text:string,type:'info'|'damage'|'effect'='info')=>{
    setBattleLogs(prev=>[...prev,{text,type}]);
  };

  const getHealthColor = (current: number, max: number) => {
    const percentage = (current / max) * 100;
    if (percentage > 50) return 'bg-green-500';
    if (percentage > 20) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getEffectFromMove=(name:string):EffectType=>{
    const n=name.toLowerCase();
    if(n.includes('thunder')||n.includes('shock')||n.includes('bolt')) return 'electric';
    if(n.includes('ember')||n.includes('fire')||n.includes('flame')) return 'fire';
    if(n.includes('water')||n.includes('bubble')||n.includes('gun')) return 'water';
    if(n.includes('vine')||n.includes('leaf')||n.includes('razor')) return 'grass';
    if(n.includes('scratch')||n.includes('claw')||n.includes('cut')) return 'scratch';
    return 'physical';
  };

  const triggerEffect=(effectType:string|EffectType,target:'player'|'enemy',damage?:number,crit?:boolean)=>{

    let type: EffectType = 'physical';
    if (effectType === 'heal') type = 'heal';
    else if (['electric','fire','water','grass','scratch'].includes(effectType as string)) type = effectType as EffectType;
    else type = getEffectFromMove(effectType as string);

    setActiveEffect({type,target});

    const colorMap:Record<string,string>={
      electric:'bg-yellow-300/40',
      fire:'bg-orange-400/40',
      water:'bg-blue-400/40',
      grass:'bg-green-400/40',
      scratch:'bg-white/30',
      physical:'bg-white/20',
      heal: 'bg-green-300/40'
    };

    setScreenFlash(colorMap[type]||'bg-white/20');

    if (type !== 'heal') {
        setCameraShake(true);
        setTimeout(()=>setCameraShake(false),250);
    }

    if(damage){
      setDamagePopup({value:damage,target,crit});
      setTimeout(()=>setDamagePopup(null),900);
    }

    setTimeout(()=>{
      setActiveEffect(null);
      setScreenFlash(null);
    },600);
  };

  const calcDamage=(power:number,level:number)=>{
    const crit=Math.random()<0.1;
    let dmg=Math.floor((power*(level/2))/5);
    if(crit) dmg=Math.floor(dmg*1.5);
    return {dmg:Math.max(1,dmg),crit};
  };

  const handleUseItem = async (itemName: string) => {
    if (!isPlayerTurn || battleEnded || isAttacking) return;
    if ((inventory[itemName] || 0) <= 0) return;

    setShowItemMenu(false);
    setIsAttacking(true);
    
    if (itemName === 'Potion') {
        addLog(`> ${playerPokemon.name} used a Potion!`);
        onConsumeItem(itemName);
        
        await wait(500);
        
        const healAmount = 20;
        const newHp = Math.min(playerPokemon.maxHp, playerHP + healAmount);
        const healed = newHp - playerHP;
        
        setPlayerHP(newHp);
        triggerEffect('heal', 'player');
        
        addLog(`> Recovered ${healed} HP!`,'effect');
        await wait(800);
        
        setIsPlayerTurn(false);
        setTimeout(enemyTurn, 900);
    } else if (itemName === 'Pokeball') {
        addLog(`> You threw a Pokeball!`);
        onConsumeItem(itemName);
        
        await wait(500);
        triggerEffect('catch', 'enemy');
        await wait(1000);

        // Catch Rate Logic
        const catchRate = ((enemyPokemon.maxHp * 3 - enemyHP * 2) * 255) / (enemyPokemon.maxHp * 3); // Gen 1 formula simplified
        const roll = Math.random() * 255;

        if (roll < catchRate) {
            setBattleEnded(true);
            addLog(`> Gotcha! ${enemyPokemon.name} was caught!`, 'effect');
            audioService.playSfx('catch');
            await wait(1000);
            onCatch(enemyPokemon);
        } else {
            addLog(`> Argh! Almost had it!`);
            await wait(800);
            setIsPlayerTurn(false);
            setTimeout(enemyTurn, 900);
        }
    } else {
        addLog(`> Used ${itemName}, but nothing happened!`);
        setIsAttacking(false);
    }
  };

  const handlePlayerAttack=async(move:Move)=>{

    if(!isPlayerTurn||battleEnded||isAttacking) return;

    setIsAttacking(true);
    setPlayerAttackAnim(true);
    addLog(`> ${playerPokemon.name} uses ${move.name}!`);
    audioService.playSfx('attack');

    await wait(220);
    setPlayerAttackAnim(false);

    const {dmg,crit}=calcDamage(move.power,playerPokemon.level);

    triggerEffect(move.name,'enemy',dmg,crit);

    await wait(350);

    const newHp=Math.max(0,enemyHP-dmg);
    setEnemyHP(newHp);
    addLog(`> It dealt ${dmg} damage!`,'damage');
    audioService.playSfx('damage');

    generateBattleCommentary(move.name,playerPokemon.name,enemyPokemon.name,dmg,crit)
      .then(t=>addLog(t,'effect'))
      .catch(()=>{});

    if(newHp<=0){
      audioService.playSfx('faint');
      setBattleEnded(true);
      const xp=enemyPokemon.level*10;
      const quote=await generateVictoryQuote(playerPokemon.name,playerPokemon.level);
      addLog(quote,'effect');
      addLog(`You won! Gained ${xp} XP.`);
      audioService.playSfx('level_up');
      setTimeout(()=>onWin(xp),1800);
    }else{
      setIsPlayerTurn(false);
      setTimeout(enemyTurn,900);
    }

    setIsAttacking(false);
  };

  const enemyTurn=async()=>{

    if(battleEnded) return;

    const move=enemyPokemon.moves[Math.floor(Math.random()*enemyPokemon.moves.length)];

    addLog(`> ${enemyPokemon.name} uses ${move.name}!`);
    audioService.playSfx('attack');

    setEnemyAttackAnim(true);
    await wait(220);
    setEnemyAttackAnim(false);

    const {dmg,crit}=calcDamage(move.power,enemyPokemon.level);

    triggerEffect(move.name,'player',dmg,crit);

    await wait(350);

    const newHp=Math.max(0,playerHP-dmg);
    setPlayerHP(newHp);
    addLog(`> ${playerPokemon.name} took ${dmg} damage!`,'damage');
    audioService.playSfx('damage');

    if(newHp<=0){
      audioService.playSfx('faint');
      setBattleEnded(true);
      addLog(`${playerPokemon.name} fainted...`,'damage');
      setTimeout(onLose,1600);
    }else{
      setIsPlayerTurn(true);
    }
  };

  const renderSprite=(sprite:string,alt:string)=>{
    if(sprite.startsWith('http')){
      return <img src={sprite} alt={alt} className="w-28 h-28 object-contain" style={{imageRendering:'pixelated'}}/>;
    }
    return <span className="text-6xl drop-shadow-lg">{sprite}</span>;
  };

  const RenderEffect=()=>{

    if(!activeEffect) return null;

    const pos=activeEffect.target==='enemy'
      ? 'top-10 right-10'
      : 'bottom-16 left-10';

    let icon=<Asterisk className="w-16 h-16 text-white"/>;
    let anim="animate-ping";
    let color="text-white";

    switch(activeEffect.type){
      case 'electric':
        icon=<Zap className="w-20 h-20 fill-yellow-400"/>;
        anim="animate-bounce";
        color="text-yellow-300";
        break;
      case 'fire':
        icon=<Flame className="w-20 h-20 fill-orange-500"/>;
        anim="animate-pulse";
        color="text-orange-400";
        break;
      case 'water':
        icon=<Droplets className="w-20 h-20 fill-blue-500"/>;
        anim="animate-bounce";
        color="text-blue-400";
        break;
      case 'grass':
        icon=<Leaf className="w-20 h-20 fill-green-500"/>;
        anim="animate-spin";
        color="text-green-400";
        break;
      case 'scratch':
        icon=<div className="text-5xl font-black">///</div>;
        anim="animate-pulse";
        break;
      case 'heal':
        icon=<Heart className="w-20 h-20 fill-green-500"/>;
        anim="animate-bounce";
        color="text-green-400";
        break;
      case 'catch':
        icon=<div className="text-6xl">🔴</div>;
        anim="animate-ping";
        break;
      default:
        icon=<div className="text-5xl font-black">POW!</div>;
    }

    return(
      <div className={`absolute z-[60] ${pos} pointer-events-none`}>
        <div className={`${anim} ${color}`}>{icon}</div>
      </div>
    );
  };

  const RenderDamagePopup=()=>{

    if(!damagePopup) return null;

    const pos=damagePopup.target==='enemy'
      ? 'top-28 right-28'
      : 'bottom-36 left-24';

    return(
      <div className={`absolute ${pos} z-[80] pointer-events-none`}>
        <div className={`
          text-3xl font-black drop-shadow-lg
          ${damagePopup.crit?'text-yellow-300 scale-125':'text-white'}
          animate-[floatUp_0.9s_ease-out_forwards]
        `}>
          {damagePopup.crit&&'CRIT! '}
          -{damagePopup.value}
        </div>
      </div>
    );
  };

  return (

    <div className={`
      absolute inset-0 z-50 flex items-center justify-center
      bg-black/90
      ${cameraShake?'animate-[shake_0.25s_linear]':''}
    `}>

      <div className="w-full h-full md:max-w-2xl md:h-[600px] bg-gray-900 border-white md:border-4 md:rounded-lg overflow-hidden flex flex-col relative">

        {screenFlash&&(
          <div className={`absolute inset-0 z-[70] pointer-events-none ${screenFlash} animate-pulse`} />
        )}

        <RenderEffect/>
        <RenderDamagePopup/>

        <div className="flex-grow relative bg-gradient-to-b from-gray-700 to-gray-800 p-4">

          {/* Enemy HUD */}
          <div className="absolute top-4 right-4 flex flex-col items-end z-20">
            <div className="bg-white text-black px-2 py-0.5 rounded-t border-2 border-black pixel-font text-[10px] md:text-xs shadow-md">
              {enemyPokemon.name} <span className="text-gray-500">Lv{enemyPokemon.level}</span>
            </div>
            <div className="bg-white px-1.5 py-1 rounded-b border-x-2 border-b-2 border-black w-32 md:w-48 shadow-md">
              <div className="w-full bg-gray-300 h-2 md:h-3 rounded-full overflow-hidden mb-0.5 border border-gray-400">
                <div 
                  className={`h-full transition-all duration-500 ${getHealthColor(enemyHP, enemyPokemon.maxHp)}`}
                  style={{ width: `${(enemyHP / enemyPokemon.maxHp) * 100}%` }}
                />
              </div>
              <div className="text-right text-[10px] font-bold font-mono leading-none">
                {enemyHP}/{enemyPokemon.maxHp}
              </div>
            </div>
          </div>

          <div className={`absolute top-20 right-16 transition ${enemyAttackAnim?'scale-125 -translate-x-8 translate-y-6':''}`}>
            {renderSprite(enemyPokemon.sprite,enemyPokemon.name)}
          </div>

          {/* Player HUD */}
          <div className="absolute bottom-10 left-4 flex flex-col items-start z-20">
            <div className="bg-white text-black px-2 py-0.5 rounded-t border-2 border-black pixel-font text-[10px] md:text-xs shadow-md">
              {playerPokemon.name} <span className="text-gray-500">Lv{playerPokemon.level}</span>
            </div>
            <div className="bg-white px-1.5 py-1 rounded-b border-x-2 border-b-2 border-black w-32 md:w-48 shadow-md">
              <div className="w-full bg-gray-300 h-2 md:h-3 rounded-full overflow-hidden mb-0.5 border border-gray-400">
                <div 
                  className={`h-full transition-all duration-500 ${getHealthColor(playerHP, playerPokemon.maxHp)}`}
                  style={{ width: `${(playerHP / playerPokemon.maxHp) * 100}%` }}
                />
              </div>
              <div className="text-right text-[10px] font-bold font-mono leading-none">
                {playerHP}/{playerPokemon.maxHp}
              </div>
            </div>
          </div>

          <div className={`absolute bottom-20 left-16 transition ${playerAttackAnim?'translate-x-10 -translate-y-6 rotate-12':''}`}>
            {renderSprite(playerPokemon.sprite,playerPokemon.name)}
          </div>

        </div>

        <div className="h-56 bg-gray-100 border-t-4 border-white flex">

          <div className="flex-1 p-3 bg-blue-900 text-white text-xs font-mono overflow-y-auto">
            {battleLogs.length===0&&<p>A wild {enemyPokemon.name} appeared!</p>}
            {battleLogs.map((l,i)=>(
              <div key={i} className={l.type==='damage'?'text-red-300':l.type==='effect'?'text-yellow-300':''}>
                {l.text}
              </div>
            ))}
            <div ref={logsEndRef}/>
          </div>

          <div className="w-64 bg-white p-2 grid grid-cols-2 gap-2">

            {showItemMenu ? (
              <>
                 {Object.entries(inventory).map(([item, count]) => (
                   <button 
                      key={item}
                      disabled={count === 0}
                      onClick={() => handleUseItem(item)}
                      className="bg-blue-100 hover:bg-blue-200 border rounded p-1 font-bold text-xs flex justify-between items-center px-2 disabled:opacity-50 disabled:bg-gray-100"
                   >
                      <span>{item}</span>
                      <span>x{count}</span>
                   </button>
                 ))}
                 <button onClick={() => setShowItemMenu(false)} className="col-span-2 bg-gray-200 border rounded p-1 font-bold text-xs flex items-center justify-center gap-1 hover:bg-gray-300">
                    <Reply size={14}/> Back (B)
                 </button>
              </>
            ) : isPlayerTurn ? (
              <>
                {playerPokemon.moves.map((m,i)=>(
                  <button key={i}
                    onClick={()=>handlePlayerAttack(m)}
                    className="bg-gray-200 hover:bg-gray-300 border rounded p-1 font-bold text-sm">
                    {m.name}
                  </button>
                ))}
                <button onClick={() => setShowItemMenu(true)} className="bg-green-100 hover:bg-green-200 border rounded p-1 font-bold flex items-center justify-center gap-1 text-sm">
                   <Briefcase size={14}/> Item
                </button>
                <button onClick={onRun} className="bg-yellow-200 hover:bg-yellow-300 border rounded p-1 font-bold text-sm">
                  Run
                </button>
              </>
            ):(
              <div className="col-span-2 flex items-center justify-center font-bold animate-pulse">
                Enemy Turn...
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};

export default BattleScreen;