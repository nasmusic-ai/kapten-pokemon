import { Howl } from 'howler';

class AudioService {
  private bgm: Howl | null = null;
  private currentTrackId: string | null = null;
  private isMuted: boolean = false;
  private audioContext: AudioContext | null = null;

  constructor() {
    // Initialize AudioContext for synthesized SFX
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.error('Web Audio API not supported');
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.bgm) {
      this.bgm.mute(this.isMuted);
    }
    return this.isMuted;
  }

  playBgm(trackUrl: string) {
    if (this.isMuted) return;
    if (this.currentTrackId === trackUrl) return;

    if (this.bgm) {
      this.bgm.fade(0.5, 0, 1000);
      setTimeout(() => {
        this.bgm?.unload();
      }, 1000);
    }

    this.currentTrackId = trackUrl;
    this.bgm = new Howl({
      src: [trackUrl],
      loop: true,
      volume: 0.5,
      html5: true, // Force HTML5 Audio to stream large files
    });

    this.bgm.play();
    this.bgm.fade(0, 0.5, 1000);
  }

  stopBgm() {
    if (this.bgm) {
      this.bgm.fade(0.5, 0, 1000);
      setTimeout(() => {
        this.bgm?.stop();
        this.bgm = null;
        this.currentTrackId = null;
      }, 1000);
    }
  }

  // Synthesize simple SFX using Web Audio API
  playSfx(type: 'step' | 'bump' | 'menu' | 'select' | 'battle_start' | 'attack' | 'damage' | 'faint' | 'catch' | 'level_up') {
    if (this.isMuted || !this.audioContext) return;

    // Resume context if suspended (browser policy)
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    const now = this.audioContext.currentTime;

    switch (type) {
      case 'step':
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;

      case 'bump':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.linearRampToValueAtTime(50, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;

      case 'menu':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;

      case 'select':
        osc.type = 'square';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(880, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;

      case 'battle_start':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.linearRampToValueAtTime(880, now + 0.5);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
        break;

      case 'attack':
        osc.type = 'triangle'; // Noise buffer is better but complex
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.2);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
        break;

      case 'damage':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(100, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;

      case 'faint':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.linearRampToValueAtTime(110, now + 1.0);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 1.0);
        osc.start(now);
        osc.stop(now + 1.0);
        break;

      case 'catch':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1100, now + 0.1);
        osc.frequency.setValueAtTime(1320, now + 0.2);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
        break;
        
      case 'level_up':
        osc.type = 'square';
        // Simple arpeggio
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C E G C
        notes.forEach((freq, i) => {
            const o = this.audioContext!.createOscillator();
            const g = this.audioContext!.createGain();
            o.type = 'square';
            o.frequency.value = freq;
            o.connect(g);
            g.connect(this.audioContext!.destination);
            g.gain.setValueAtTime(0.1, now + i * 0.1);
            g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);
            o.start(now + i * 0.1);
            o.stop(now + i * 0.1 + 0.3);
        });
        break;
    }
  }
}

export const audioService = new AudioService();
