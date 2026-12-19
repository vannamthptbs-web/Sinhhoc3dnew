import type { ModelDef } from './engine';

/** Mỗi mô hình được tải khi cần (code-splitting) */
export const MODEL_REGISTRY: Record<string, () => Promise<{ default: ModelDef }>> = {
  m01_biology_fields: () => import('./models/m01_biology_fields'),
  m02_lab_methods: () => import('./models/m02_lab_methods'),
  m03_levels: () => import('./models/m03_levels'),
  m04_water: () => import('./models/m04_water'),
  m05_biomolecules: () => import('./models/m05_biomolecules'),
  m07_prokaryote: () => import('./models/m07_prokaryote'),
  m08_eukaryote: () => import('./models/m08_eukaryote'),
  m10_membrane_transport: () => import('./models/m10_membrane_transport'),
  m12_cell_signalling: () => import('./models/m12_cell_signalling'),
  m13_atp_enzyme: () => import('./models/m13_atp_enzyme'),
  m14_respiration_photosynthesis: () => import('./models/m14_respiration_photosynthesis'),
  m16_mitosis: () => import('./models/m16_mitosis'),
  m17_meiosis: () => import('./models/m17_meiosis'),
  m19_cell_technology: () => import('./models/m19_cell_technology'),
  m20_microbe_diversity: () => import('./models/m20_microbe_diversity'),
  m21_bacterial_growth: () => import('./models/m21_bacterial_growth'),
  m22_microbe_applications: () => import('./models/m22_microbe_applications'),
  m24_virus: () => import('./models/m24_virus'),
  m25_hiv_flu: () => import('./models/m25_hiv_flu'),
  // Pilot Sinh học 11 (local, chưa push live)
  b11_m01_metabolism_overview: () => import('./models/b11_m01_metabolism_overview'),
  b11_m02_water_minerals: () => import('./models/b11_m02_water_minerals'),
  b11_m03_water_minerals_lab: () => import('./models/b11_m03_water_minerals_lab'),
  b11_m05_photosynthesis_lab: () => import('./models/b11_m05_photosynthesis_lab'),
  b11_m06_plant_respiration: () => import('./models/b11_m06_plant_respiration'),
  b11_m07_plant_respiration_lab: () => import('./models/b11_m07_plant_respiration_lab'),
  b11_m08_animal_digestion: () => import('./models/b11_m08_animal_digestion'),
  b11_m09_animal_respiration: () => import('./models/b11_m09_animal_respiration'),
  b11_m11_circulation_lab: () => import('./models/b11_m11_circulation_lab'),
  b11_m12_immunity: () => import('./models/b11_m12_immunity'),
  b11_m13_excretion_homeostasis: () => import('./models/b11_m13_excretion_homeostasis'),
  b11_m04_photosynthesis: () => import('./models/b11_m04_photosynthesis'),
  b11_m10_circulation: () => import('./models/b11_m10_circulation'),
  b11_m17_neuron: () => import('./models/b11_m17_neuron'),
};

export const MODEL_IDS = Object.keys(MODEL_REGISTRY);
