export type Provenance = 'archival' | 'reconstruction' | 'reenactment' | 'illustration';
export type SceneKind = 'archival-image' | 'archival-video' | 'reconstruction' | 'reenactment' | 'artifact' | 'map' | 'parallax' | 'graphic';
export type CameraMove = 'push-in' | 'pull-back' | 'pan-left' | 'pan-right' | 'static';

export type DocumentarySceneSpec = {
  id: string;
  from: number;
  durationInFrames: number;
  kind: SceneKind;
  asset?: string;
  title?: string;
  subtitle?: string;
  dateLabel?: string;
  provenance: Provenance;
  sourceLabel?: string;
  sourceCredit?: string;
  camera?: {move?: CameraMove; intensity?: number};
  route?: {path: string; start: [number, number]; end: [number, number]; color?: string};
  parallax?: {background: string; midground: string; foreground: string};
};

export type DocumentaryEpisode = {
  comp: string;
  width?: number;
  height?: number;
  fps?: number;
  durationInFrames?: number;
  scenes: DocumentarySceneSpec[];
  audio?: {
    voiceover?: string;
    music?: string;
    effects?: string;
    musicVolume?: number;
    effectsVolume?: number;
  };
};
