import { GeneratedShot, FiboModel, ShotStatus } from '../types';

const WAIT_TIME_MS = 1500;

export const parseScriptToShots = async (scriptText: string): Promise<GeneratedShot[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simulate intelligent parsing of a script into structured JSON shots
      const lines = scriptText.split('\n').filter(l => l.trim().length > 0);
      const shots: GeneratedShot[] = [];
      
      // Generate a few mock shots based on input length
      const count = Math.min(Math.max(3, lines.length), 6); 
      
      for (let i = 0; i < count; i++) {
        shots.push({
          id: `shot_${Date.now()}_${i}`,
          scene_slug: `SCENE ${i+1} - EXT. LOCATION - DAY`,
          script_content: lines[i] || "Character stands in the void, contemplating the JSON structure.",
          visual_description: "Cinematic establishing shot, high contrast, anamorphic lens flare.",
          model: FiboModel.VLM_4B,
          camera: {
            focal_length_mm: 35 + (i * 15),
            aperture_fstop: 2.8,
            shutter_angle: 180,
            iso: 800,
            sensor_crop_factor: 1.0,
            tilt_angle: 0,
            dolly_zoom: 0
          },
          lighting: {
            hdri_environment: "industrial_sunset_4k.exr",
            key_light_kelvin: 5600,
            key_light_intensity: 1.0,
            fill_ratio: 0.25,
            volumetric_fog_density: 0.05
          },
          continuity_seed: 42069 + i,
          frame_range: [1001 + (i * 100), 1001 + ((i+1) * 100) - 1],
          render_passes: ["Beauty", "Z-Depth", "Normal", "Albedo"],
          status: ShotStatus.IDLE,
          log_output: ["Initializing shot context..."]
        });
      }
      resolve(shots);
    }, WAIT_TIME_MS);
  });
};

export const generateShotImage = async (shot: GeneratedShot): Promise<string> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Return a random picsum image to simulate the generated output
      const width = 1920;
      const height = 1080;
      const seed = shot.continuity_seed;
      resolve(`https://picsum.photos/seed/${seed}/${width}/${height}`);
    }, 2000); // 2 second generation time simulation
  });
};

export const exportToNuke = (shots: GeneratedShot[]) => {
  const script = `# NV 14.0v1\n# FIBO GENERATED NUKE SCRIPT\nRoot {\n format "2048 858 0 0 2048 858 1 2K_Scope"\n proxy_type scale\n proxy_format "1024 429 0 0 1024 429 1 1K_Scope"\n colorManagement Nuke\n workingSpaceLUT linear\n monitorLut sRGB\n int8Lut sRGB\n int16Lut sRGB\n logLut Cineon\n floatLut linear\n}\n${shots.map(s => `Read {\n inputs 0\n file "${s.id}_Beauty.exr"\n format "2048 858 0 0 2048 858 1 2K_Scope"\n origset true\n name Read_${s.id}\n xpos 0\n ypos 0\n}`).join('\n')}`;
  return script;
};
