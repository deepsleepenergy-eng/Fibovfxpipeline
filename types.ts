// Enums for strict typing of VFX parameters
export enum FiboModel {
  BASE = "FIBO-Base-v2.1",
  VLM_4B = "FIBO-VLM-4B-Pro"
}

export enum ShotStatus {
  IDLE = "IDLE",
  PARSING = "PARSING",
  QUEUED = "QUEUED",
  GENERATING = "GENERATING",
  REFINING = "REFINING",
  DONE = "DONE",
  ERROR = "ERROR"
}

export interface CameraParams {
  focal_length_mm: number;
  aperture_fstop: number;
  shutter_angle: number;
  iso: number;
  sensor_crop_factor: number;
  tilt_angle: number;
  dolly_zoom: number;
}

export interface LightingRig {
  hdri_environment: string;
  key_light_kelvin: number;
  key_light_intensity: number;
  fill_ratio: number;
  volumetric_fog_density: number;
}

export interface ShotMetadata {
  id: string;
  scene_slug: string;
  script_content: string;
  visual_description: string;
  model: FiboModel;
  camera: CameraParams;
  lighting: LightingRig;
  continuity_seed: number;
  frame_range: [number, number];
  render_passes: string[]; // e.g. ["beauty", "depth", "normal", "cryptomatte"]
}

export interface GeneratedShot extends ShotMetadata {
  status: ShotStatus;
  preview_url?: string;
  render_time_ms?: number;
  vram_usage_gb?: number;
  log_output: string[];
}

export interface PipelineMetrics {
  consistency_score: number;
  gpu_utilization: number;
  throughput_fps: number;
  vram_peak: number;
  semantic_accuracy: number;
}
