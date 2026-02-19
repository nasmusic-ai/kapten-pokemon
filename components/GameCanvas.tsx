import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import {
  TILE_SIZE,
  TILES,
  MOVEMENT_SPEED,
  VIEWPORT_WIDTH,
  VIEWPORT_HEIGHT
} from '../constants';
import { Position, Direction, GameMode, MapData, NPC } from '../types';
import { audioService } from '../services/audio';

interface GameCanvasProps {
  playerPos: Position;
  setPlayerPos: (pos: Position) => void;
  direction: Direction;
  setDirection: (dir: Direction) => void;
  gameMode: GameMode;
  onEncounter: () => void;
  onWarp: (targetMapId: string, targetPos: Position) => void;
  onInteract: (npc: NPC) => void;
  isMoving: boolean;
  setIsMoving: (moving: boolean) => void;
  playerSprite: string;
  currentMap: MapData;
  allMaps: Record<string, MapData>; // NEW: all maps for dynamic switching
}

const GameCanvas: React.FC<GameCanvasProps> = ({
  playerPos,
  setPlayerPos,
  direction,
  setDirection,
  gameMode,
  onEncounter,
  onWarp,
  onInteract,
  isMoving,
  setIsMoving,
  playerSprite,
  currentMap,
  allMaps
}) => {

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const keysPressed = useRef<Set<string>>(new Set());
  const playerImageRef = useRef<HTMLImageElement | null>(null);
  const lastBumpRef = useRef(0);

  const [targetPos, setTargetPos] = useState(playerPos);
  const [pixelOffset, setPixelOffset] = useState({ x: 0, y: 0 });
  const [frameIndex, setFrameIndex] = useState(0);
  const [interactionTarget, setInteractionTarget] = useState<NPC | null>(null);

  /* ---------------- NPC FAST LOOKUP ---------------- */
  const npcMap = useMemo(() => {
    const m = new Map<string, NPC>();
    currentMap.npcs.forEach(n => m.set(`${n.x},${n.y}`, n));
    return m;
  }, [currentMap.npcs]);

  /* ---------------- SYNC AFTER WARP ---------------- */
  useEffect(() => {
    setTargetPos(playerPos);
    setPixelOffset({ x: 0, y: 0 });
  }, [playerPos, currentMap.id]);

  /* ---------------- INPUT ---------------- */
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (gameMode !== GameMode.ROAMING) return;

      const key = e.key.toLowerCase();
      if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key)) {
        e.preventDefault();
      }
      keysPressed.current.add(key);

      if ((key === 'enter' || key === ' ') && interactionTarget) {
        onInteract(interactionTarget);
      }
    };

    const up = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [gameMode, interactionTarget, onInteract]);

  /* ---------------- INTERACTION CHECK ---------------- */
  useEffect(() => {
    if (isMoving) {
      setInteractionTarget(null);
      return;
    }

    const dirMap: Record<Direction, [number, number]> = {
      UP: [0, -1],
      DOWN: [0, 1],
      LEFT: [-1, 0],
      RIGHT: [1, 0]
    };
    const [dx, dy] = dirMap[direction];
    const npc = npcMap.get(`${playerPos.x + dx},${playerPos.y + dy}`) ?? null;
    setInteractionTarget(npc);
  }, [playerPos, direction, isMoving, npcMap]);

  /* ---------------- LOAD SPRITE ---------------- */
  useEffect(() => {
    if (!playerSprite.startsWith('http')) {
      playerImageRef.current = null;
      return;
    }

    const img = new Image();
    img.src = playerSprite;
    img.onload = () => playerImageRef.current = img;
    img.onerror = () => playerImageRef.current = null;
  }, [playerSprite]);

  /* ---------------- CAMERA ---------------- */
  const getCamera = (visualX: number, visualY: number, mapWidth: number, mapHeight: number) => {
    const halfW = (VIEWPORT_WIDTH * TILE_SIZE) / 2;
    const halfH = (VIEWPORT_HEIGHT * TILE_SIZE) / 2;

    let camX = visualX + TILE_SIZE/2 - halfW;
    let camY = visualY + TILE_SIZE/2 - halfH;

    const maxX = Math.max(0, mapWidth*TILE_SIZE - VIEWPORT_WIDTH*TILE_SIZE);
    const maxY = Math.max(0, mapHeight*TILE_SIZE - VIEWPORT_HEIGHT*TILE_SIZE);

    camX = Math.max(0, Math.min(camX, maxX));
    camY = Math.max(0, Math.min(camY, maxY));

    if (mapWidth < VIEWPORT_WIDTH)
      camX = -(VIEWPORT_WIDTH*TILE_SIZE - mapWidth*TILE_SIZE)/2;

    if (mapHeight < VIEWPORT_HEIGHT)
      camY = -(VIEWPORT_HEIGHT*TILE_SIZE - mapHeight*TILE_SIZE)/2;

    return { camX, camY };
  };

  /* ---------------- GAME LOOP ---------------- */
  const animate = useCallback((time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const delta = (time - lastTimeRef.current) / 16.67;
    lastTimeRef.current = time;

    if (gameMode === GameMode.ROAMING) {
      if (!isMoving) {
        const k = keysPressed.current;
        const controls = [
          ['arrowup','w','UP',0,-1],
          ['arrowdown','s','DOWN',0,1],
          ['arrowleft','a','LEFT',-1,0],
          ['arrowright','d','RIGHT',1,0],
        ] as const;

        for (const [a,b,dir,dx,dy] of controls) {
          if (k.has(a) || k.has(b)) {
            if (dir !== direction) setDirection(dir);

            const nextX = playerPos.x + dx;
            const nextY = playerPos.y + dy;
            const h = currentMap.layout.length;
            const w = currentMap.layout[0].length;

            if (nextX>=0 && nextX<w && nextY>=0 && nextY<h) {
              const tile = TILES[currentMap.layout[nextY][nextX]];
              const npc = npcMap.has(`${nextX},${nextY}`);

              if (tile?.walkable && !npc) {
                setTargetPos({x:nextX,y:nextY});
                setIsMoving(true);
                audioService.playSfx('step');
              } else {
                const now = Date.now();
                if (now - lastBumpRef.current > 300) {
                   audioService.playSfx('bump');
                   lastBumpRef.current = now;
                }
              }
            }
            break;
          }
        }

      } else {
        const speed = MOVEMENT_SPEED * delta;
        let x = pixelOffset.x;
        let y = pixelOffset.y;

        if (targetPos.x > playerPos.x) x += speed;
        if (targetPos.x < playerPos.x) x -= speed;
        if (targetPos.y > playerPos.y) y += speed;
        if (targetPos.y < playerPos.y) y -= speed;

        const reached = Math.abs(x) >= TILE_SIZE || Math.abs(y) >= TILE_SIZE;

        if (reached) {
          setPlayerPos(targetPos);
          setPixelOffset({x:0,y:0});
          setIsMoving(false);

          const warp = currentMap.warps.find(w => w.x===targetPos.x && w.y===targetPos.y);
          if (warp) {
            const targetMap = allMaps[warp.targetMapId];
            if (targetMap) {
              onWarp(warp.targetMapId,{x:warp.targetX,y:warp.targetY});
            }
          } else {
            const tile = TILES[currentMap.layout[targetPos.y][targetPos.x]];
            if (tile?.encounterRate && Math.random() < tile.encounterRate)
              setTimeout(onEncounter,120);
          }
        } else {
          setPixelOffset({x,y});
        }
      }
    }

    renderCanvas();
    requestRef.current = requestAnimationFrame(animate);
  }, [
    gameMode,isMoving,playerPos,targetPos,pixelOffset,
    direction,setDirection,setPlayerPos,setIsMoving,
    onEncounter,onWarp,currentMap,npcMap,allMaps
  ]);

  useEffect(()=>{
    requestRef.current = requestAnimationFrame(animate);
    return ()=> requestRef.current && cancelAnimationFrame(requestRef.current);
  },[animate]);

  /* ---------------- WALK ANIMATION ---------------- */
  useEffect(()=>{
    const id=setInterval(()=>setFrameIndex(f=>f?0:1),350);
    return ()=>clearInterval(id);
  },[]);

  /* ---------------- RENDER ---------------- */
  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle='#111';
    ctx.fillRect(0,0,canvas.width,canvas.height);

    const visualX = playerPos.x*TILE_SIZE + pixelOffset.x;
    const visualY = playerPos.y*TILE_SIZE + pixelOffset.y;

    const mapH=currentMap.layout.length;
    const mapW=currentMap.layout[0].length;
    const {camX,camY}=getCamera(visualX,visualY,mapW,mapH);

    ctx.save();
    ctx.translate(-camX,-camY);
    ctx.font='24px serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';

    /* MAP */
    for(let y=0;y<mapH;y++){
      for(let x=0;x<mapW;x++){
        const tile=TILES[currentMap.layout[y][x]];
        if(!tile) continue;
        const dx=x*TILE_SIZE;
        const dy=y*TILE_SIZE;

        ctx.fillStyle=tile.color;
        ctx.fillRect(dx,dy,TILE_SIZE,TILE_SIZE);

        if(!['PATH','WATER','FLOOR','RUG','SAND'].includes(tile.type))
          ctx.fillText(tile.sprite,dx+TILE_SIZE/2,dy+TILE_SIZE/2);
      }
    }

    /* PLAYER */
    const bob=isMoving?(frameIndex?2:-2):0;
    
    // Draw Character Helper
    const drawCharacter = (
        x: number, 
        y: number, 
        sprite: string, 
        dir: Direction, 
        isMoving: boolean, 
        color: string = '#ef4444'
    ) => {
        const bobOffset = isMoving ? (frameIndex ? -2 : 0) : 0;
        const centerX = x + TILE_SIZE / 2;
        const centerY = y + TILE_SIZE / 2 + bobOffset;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(centerX, y + TILE_SIZE - 4, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (sprite.startsWith('http')) {
             const s = TILE_SIZE - 4;
             if (playerImageRef.current) {
                 ctx.drawImage(playerImageRef.current, x + 2, y + 2 + bobOffset, s, s);
             }
             return;
        }

        // Body
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(centerX - 10, centerY - 10, 20, 22, 5);
        ctx.fill();

        // Head
        ctx.fillStyle = '#fca5a5'; // Skin tone
        ctx.beginPath();
        ctx.arc(centerX, centerY - 14, 9, 0, Math.PI * 2);
        ctx.fill();

        // Emoji Face (if emoji)
        if (sprite.match(/\p{Emoji}/u)) {
             ctx.font = '20px serif';
             ctx.fillText(sprite, centerX, centerY - 12);
        } else {
             // Simple Face
             ctx.fillStyle = '#000';
             const eyeOffset = dir === 'LEFT' ? -3 : (dir === 'RIGHT' ? 3 : 0);
             if (dir !== 'UP') {
                 ctx.fillRect(centerX - 3 + eyeOffset, centerY - 16, 2, 2);
                 ctx.fillRect(centerX + 1 + eyeOffset, centerY - 16, 2, 2);
             }
        }
    };

    /* NPCs */
    currentMap.npcs.forEach(npc=>{
      const dx=npc.x*TILE_SIZE;
      const dy=npc.y*TILE_SIZE;
      drawCharacter(dx, dy, npc.sprite, npc.direction, false, npc.color || '#9ca3af');

      if(interactionTarget?.id===npc.id){
        ctx.fillStyle='white';
        ctx.fillRect(dx+TILE_SIZE/2+10,dy,20,20);
        ctx.fillStyle='black';
        ctx.font='16px sans-serif';
        ctx.fillText('!',dx+TILE_SIZE/2+20,dy+10);
      }
    });

    /* PLAYER */
    drawCharacter(visualX, visualY, playerSprite, direction, isMoving, '#3b82f6');

    ctx.restore();
  };

  return (
    <div className="relative border-4 md:border-8 border-gray-700 rounded-xl shadow-2xl bg-black overflow-hidden mx-auto max-w-full">
      <canvas
        ref={canvasRef}
        width={VIEWPORT_WIDTH*TILE_SIZE}
        height={VIEWPORT_HEIGHT*TILE_SIZE}
        className="block w-full h-auto"
        style={{imageRendering:'pixelated'}}
      />
    </div>
  );
};

export default GameCanvas;
