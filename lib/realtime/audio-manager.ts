/**
 * Production Audio Pipeline for LinguaBridge AI.
 * Handles microphone capture, PCM conversion, streaming chunk generation,
 * low-latency gapless PCM audio playback, voice activity detection, and interruption.
 */

export interface AudioManagerCallbacks {
  onAudioChunk: (base64Pcm: string, t0: number) => void;
  onUserSpeechStart?: () => void;
  onUserSpeechEnd?: () => void;
  onPlaybackStart?: (t4?: number) => void;
  onPlaybackEnd?: () => void;
  onInterruption?: () => void;
  onError?: (err: Error) => void;
}

export class AudioManager {
  private inputAudioCtx: AudioContext | null = null;
  private outputAudioCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | AudioWorkletNode | null = null;

  // Output playback scheduling
  private scheduledSources: AudioBufferSourceNode[] = [];
  private nextPlayTime = 0;
  private isPlayingOutput = false;
  private isCapturing = false;

  // VAD & Voice levels
  private isSpeaking = false;
  private silenceCounter = 0;
  private speechThreshold = 0.015; // RMS threshold

  private callbacks: AudioManagerCallbacks;

  constructor(callbacks: AudioManagerCallbacks) {
    this.callbacks = callbacks;
  }

  /**
   * Initializes microphone capture and starts streaming 16kHz 16-bit PCM chunks.
   */
  public async startCapture(): Promise<void> {
    if (this.isCapturing) return;

    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      
      // Request mono microphone stream with echo cancellation and noise suppression
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      this.inputAudioCtx = new AudioCtxClass();
      if (this.inputAudioCtx.state === 'suspended') {
        await this.inputAudioCtx.resume();
      }

      this.sourceNode = this.inputAudioCtx.createMediaStreamSource(this.mediaStream);

      // Use buffer size 2048 or 4096 (~45ms-90ms per chunk at 44.1/48kHz)
      const bufferSize = 2048;
      const processor = this.inputAudioCtx.createScriptProcessor(bufferSize, 1, 1);
      this.processorNode = processor;

      const inputSampleRate = this.inputAudioCtx.sampleRate;
      const targetSampleRate = 16000;

      processor.onaudioprocess = (e: AudioProcessingEvent) => {
        if (!this.isCapturing) return;

        const inputChannelData = e.inputBuffer.getChannelData(0);
        const t0 = Date.now();

        // Calculate RMS for VAD (Voice Activity Detection)
        let sumSquares = 0;
        for (let i = 0; i < inputChannelData.length; i++) {
          sumSquares += inputChannelData[i] * inputChannelData[i];
        }
        const rms = Math.sqrt(sumSquares / inputChannelData.length);

        // Detect user speech activity
        if (rms > this.speechThreshold) {
          this.silenceCounter = 0;
          if (!this.isSpeaking) {
            this.isSpeaking = true;
            this.callbacks.onUserSpeechStart?.();

            // If user starts speaking while translated audio is playing -> Interruption!
            if (this.isPlayingOutput) {
              this.interruptPlayback();
              this.callbacks.onInterruption?.();
            }
          }
        } else {
          this.silenceCounter++;
          // ~400ms of silence threshold
          if (this.isSpeaking && this.silenceCounter > 8) {
            this.isSpeaking = false;
            this.callbacks.onUserSpeechEnd?.();
          }
        }

        // Downsample input audio to 16kHz linear PCM
        const resampled = this.downsampleTo16k(inputChannelData, inputSampleRate, targetSampleRate);
        const base64Pcm = this.convertFloat32ToInt16Base64(resampled);

        if (base64Pcm) {
          this.callbacks.onAudioChunk(base64Pcm, t0);
        }
      };

      this.sourceNode.connect(processor);
      // Connect to destination to keep processor alive, but muted
      const silenceGain = this.inputAudioCtx.createGain();
      silenceGain.gain.value = 0;
      processor.connect(silenceGain);
      silenceGain.connect(this.inputAudioCtx.destination);

      this.isCapturing = true;

      // Handle device changes
      navigator.mediaDevices.ondevicechange = () => {
        console.warn('Audio device change detected');
      };
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Microphone initialization failed');
      this.callbacks.onError?.(error);
      throw error;
    }
  }

  /**
   * Stops microphone capture and cleans up input stream.
   */
  public stopCapture(): void {
    this.isCapturing = false;
    this.isSpeaking = false;

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(t => t.stop());
      this.mediaStream = null;
    }
    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    if (this.processorNode) {
      this.processorNode.disconnect();
      this.processorNode = null;
    }
    if (this.inputAudioCtx && this.inputAudioCtx.state !== 'closed') {
      this.inputAudioCtx.close().catch(() => {});
      this.inputAudioCtx = null;
    }
  }

  /**
   * Enqueues and plays received PCM 24kHz audio from Gemini Live.
   * Schedules chunks consecutively for seamless gapless streaming playback.
   */
  public enqueueAudioOutput(base64PcmData: string, sampleRate = 24000, t4?: number): void {
    if (!base64PcmData) return;

    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.outputAudioCtx || this.outputAudioCtx.state === 'closed') {
        this.outputAudioCtx = new AudioCtxClass({ sampleRate });
      }

      if (this.outputAudioCtx.state === 'suspended') {
        this.outputAudioCtx.resume();
      }

      const pcmBytes = this.base64ToUint8Array(base64PcmData);
      const float32Samples = this.pcm16ToFloat32(pcmBytes);

      if (float32Samples.length === 0) return;

      const audioBuffer = this.outputAudioCtx.createBuffer(1, float32Samples.length, sampleRate);
      audioBuffer.getChannelData(0).set(float32Samples);

      const source = this.outputAudioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.outputAudioCtx.destination);

      const currentTime = this.outputAudioCtx.currentTime;
      // If next play time has fallen behind, add a small 20ms jitter buffer
      if (this.nextPlayTime < currentTime) {
        this.nextPlayTime = currentTime + 0.02;
        if (!this.isPlayingOutput) {
          this.isPlayingOutput = true;
          this.callbacks.onPlaybackStart?.(t4);
        }
      }

      source.start(this.nextPlayTime);
      this.scheduledSources.push(source);
      this.nextPlayTime += audioBuffer.duration;

      source.onended = () => {
        const idx = this.scheduledSources.indexOf(source);
        if (idx !== -1) {
          this.scheduledSources.splice(idx, 1);
        }
        if (this.scheduledSources.length === 0) {
          this.isPlayingOutput = false;
          this.callbacks.onPlaybackEnd?.();
        }
      };
    } catch (err) {
      console.error('Audio playback enqueue error:', err);
    }
  }

  /**
   * Interruption: Instantly stops all playing and scheduled audio buffers.
   */
  public interruptPlayback(): void {
    for (const source of this.scheduledSources) {
      try {
        source.stop(0);
        source.disconnect();
      } catch {
        // Source might already have ended
      }
    }
    this.scheduledSources = [];
    if (this.outputAudioCtx) {
      this.nextPlayTime = this.outputAudioCtx.currentTime;
    }
    this.isPlayingOutput = false;
  }

  public isOutputPlaying(): boolean {
    return this.isPlayingOutput;
  }

  public isMicActive(): boolean {
    return this.isCapturing;
  }

  /**
   * Complete teardown of all audio resources.
   */
  public destroy(): void {
    this.interruptPlayback();
    this.stopCapture();
    if (this.outputAudioCtx && this.outputAudioCtx.state !== 'closed') {
      this.outputAudioCtx.close().catch(() => {});
      this.outputAudioCtx = null;
    }
  }

  // Helper: Linear downsampling from arbitrary rate to 16kHz
  private downsampleTo16k(buffer: Float32Array, inputRate: number, outputRate: number): Float32Array {
    if (inputRate === outputRate) return buffer;
    const ratio = inputRate / outputRate;
    const newLength = Math.round(buffer.length / ratio);
    const result = new Float32Array(newLength);
    let offsetResult = 0;
    let offsetBuffer = 0;

    while (offsetResult < result.length) {
      const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
      let accum = 0;
      let count = 0;
      for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
        accum += buffer[i];
        count++;
      }
      result[offsetResult] = count > 0 ? accum / count : 0;
      offsetResult++;
      offsetBuffer = nextOffsetBuffer;
    }
    return result;
  }

  // Helper: Convert Float32 [-1, 1] to Int16 PCM, then to Base64
  private convertFloat32ToInt16Base64(float32Array: Float32Array): string {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const uint8Array = new Uint8Array(int16Array.buffer);
    let binary = '';
    const len = uint8Array.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(uint8Array[i]);
    }
    return window.btoa(binary);
  }

  // Helper: Convert Base64 string to Uint8Array
  private base64ToUint8Array(base64: string): Uint8Array {
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  // Helper: Convert PCM 16-bit little-endian bytes to Float32 [-1, 1]
  private pcm16ToFloat32(bytes: Uint8Array): Float32Array {
    const samples = new Float32Array(Math.floor(bytes.length / 2));
    const dataView = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i = 0; i < samples.length; i++) {
      const int16 = dataView.getInt16(i * 2, true); // Little endian
      samples[i] = int16 < 0 ? int16 / 32768 : int16 / 32767;
    }
    return samples;
  }
}
