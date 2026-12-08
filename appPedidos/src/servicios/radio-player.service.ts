import { Injectable, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Radio } from '../interfaces/radio-player-native';
import { RadioPlayer, RadioPlayerItem } from '../interfaces/radio-player-native';

@Injectable({ providedIn: 'root' })
export class RadioPlayerService {
  readonly radios = signal<Radio[]>([]);
  readonly current = signal<Radio | null>(null);
  readonly isPlaying = signal(false);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  private readonly isAndroid = Capacitor.getPlatform() === 'android';
  private playlistLoaded = false;

  // --- Solo se usa en web/navegador ---
  private readonly audio = new Audio();

  constructor() {
    if (this.isAndroid) {
      this.registerNativeListeners();
    } else {
      this.registerWebAudioListeners();
    }
  }

  /** Carga el listado desde src/assets/radios.json */
  async loadRadios(): Promise<void> {
    try {
      const res = await fetch('assets/radios.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: Radio[] = await res.json();

      const validas = data.filter((r) => r?.nombre && /^https?:\/\//i.test(r?.url ?? ''));
      const descartadas = data.filter((r) => !validas.includes(r));
      if (descartadas.length) {
        console.warn('Radios descartadas por URL inválida:', descartadas.map((r) => r.nombre));
      }
      this.radios.set(validas);
    } catch (e) {
      console.error(e);
      this.error.set('No se pudo cargar el listado de radios.');
    }
  }

  async play(radio: Radio): Promise<void> {
    const index = this.radios().findIndex((r) => r.url === radio.url);
    if (index < 0) return;

    this.error.set(null);
    this.isLoading.set(true);
    this.current.set(radio);

    if (this.isAndroid) {
      try {
        await this.ensureNativePlaylist();
        await RadioPlayer.playByIndex({ index });
      } catch (e) {
        console.error(e);
        this.isLoading.set(false);
        this.error.set(`No se pudo reproducir ${radio.nombre}.`);
      }
      return;
    }

    // Web: el audio nativo del <audio> no tiene el problema del AAC-como-HLS
    this.audio.src = radio.url;
    try {
      await this.audio.play();
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return;
      if (this.current()?.url !== radio.url) return;
      this.isLoading.set(false);
      this.error.set(`No se pudo reproducir ${radio.nombre}.`);
    }
  }

  async pause(): Promise<void> {
    if (this.isAndroid) {
      await RadioPlayer.pause();
    } else {
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio.load();
      this.isLoading.set(false);
      this.isPlaying.set(false);
    }
  }

  async resume(): Promise<void> {
    if (!this.current()) return;
    if (this.isAndroid) {
      await RadioPlayer.play();
    } else {
      this.play(this.current()!);
    }
  }

  toggle(): void {
    if (this.isPlaying() || this.isLoading()) {
      this.pause();
    } else {
      this.resume();
    }
  }

  async next(): Promise<void> {
    if (this.isAndroid) {
      await RadioPlayer.next();
      return;
    }
    this.step(1);
  }

  async previous(): Promise<void> {
    if (this.isAndroid) {
      await RadioPlayer.previous();
      return;
    }
    this.step(-1);
  }

  private step(delta: number): void {
    const lista = this.radios();
    if (!lista.length) return;
    const actual = lista.findIndex((r) => r.url === this.current()?.url);
    const siguiente = lista[(actual + delta + lista.length) % lista.length];
    this.play(siguiente);
  }

  // ---- Android (Media3 nativo) ----

  private async ensureNativePlaylist(): Promise<void> {
    if (this.playlistLoaded) return;

    const items: RadioPlayerItem[] = this.radios().map((r) => ({
      id: r.url,
      title: r.nombre,
      artist: 'En vivo',
      url: r.url,
    }));

    await RadioPlayer.setPlaylist({ items });
    this.playlistLoaded = true;
  }

  private registerNativeListeners(): void {
    RadioPlayer.addListener('status', ({ status }) => {
      this.isLoading.set(status === 'loading');
      this.isPlaying.set(status === 'playing');
      if (status === 'playing') this.error.set(null);
    });

    RadioPlayer.addListener('trackChanged', ({ id }) => {
      const radio = this.radios().find((r) => r.url === id);
      if (radio) this.current.set(radio);
    });

    RadioPlayer.addListener('error', ({ message }) => {
      console.error('Error del reproductor', message);
      this.isLoading.set(false);
      this.isPlaying.set(false);
      this.error.set(`No se pudo reproducir ${this.current()?.nombre ?? 'la radio'}.`);
    });
  }

  // ---- Web (navegador) ----

  private registerWebAudioListeners(): void {
    this.audio.preload = 'none';

    this.audio.addEventListener('waiting', () => this.isLoading.set(true));

    this.audio.addEventListener('playing', () => {
      this.isLoading.set(false);
      this.isPlaying.set(true);
      this.error.set(null);
    });

    this.audio.addEventListener('pause', () => this.isPlaying.set(false));

    this.audio.addEventListener('error', () => {
      if (!this.audio.getAttribute('src')) return;
      this.isLoading.set(false);
      this.isPlaying.set(false);
      this.error.set(`No se pudo reproducir ${this.current()?.nombre ?? 'la radio'}.`);
    });
  }
}
