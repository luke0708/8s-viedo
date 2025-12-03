export interface VideoConcept {
  id: string;
  title: string;
  hook: string;
  visualDescription: string;
  cameraMovement: string;
  style: string;
  promptForVeo: string;
  estimatedDuration: string;
}

export interface GeneratedVideo {
  uri: string | null;
  state: 'idle' | 'generating' | 'completed' | 'failed';
  error?: string;
}

export interface VideoGenerationConfig {
  aspectRatio: '16:9' | '9:16';
  resolution: '720p' | '1080p';
}