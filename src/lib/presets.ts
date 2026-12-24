import type { Biome, CryptArchetype, GenSettings, RenderSettings } from './types';

export const CRYPT_ARCHETYPE_LABELS: Record<CryptArchetype, string> = {
  tomb: 'Усыпальница',
  catacombs: 'Катакомбы',
  temple: 'Храм',
  archive: 'Архив',
  prison: 'Тюрьма',
};
export const CRYPT_ARCHETYPE_IDS = Object.keys(CRYPT_ARCHETYPE_LABELS) as CryptArchetype[];

export const BIOME_LABELS: Record<Biome, string> = {
  forest: 'Лес',
  plains: 'Равнина',
  swamp: 'Болото',
  desert: 'Пустыня',
  snow: 'Снежные земли',
  cave: 'Пещера',
  dungeon: 'Подземелье',
  village: 'Деревня',
  town: 'Город',
};

export const DEFAULT_GEN: GenSettings = {
  seed: 1337,
  biome: 'forest',
  width: 36,
  height: 22,
  roughness: 0.5,
  waterLevel: 0.35,
  vegetation: 0.6,
  rocks: 0.4,
  structures: 1,
  ruined: true,
  river: true,
  road: true,
  caveOpenness: 0.5,
  rooms: 6,
  settlement: 'village',
  density: 0.42,
  publicSpaces: true,
  marketStyle: 'auto',
  marketRichness: 0.62,
  urbanDressing: 0.6,
  cityCondition: 'lived_in',
  // Новые карты получают рынок по архетипу; проекты без поля остаются на прежнем рынке.
  marketArchetype: 'auto',
  cryptDetail: .67,
  cryptTraps: true,
  cryptChasms: true,
  cryptArchetype: 'tomb',
  sceneArchetype: 'auto',
};

export const STARTER_SETTLEMENT: GenSettings = {
  ...DEFAULT_GEN,
  biome: 'town',
  settlement: 'town',
  settlementType: 'trade_town',
  width: 100,
  height: 80,
  mapSizeProfile: 'standard',
  density: 0.65,
  vegetation: 0.6,
};
export const STARTER_CRYPT: GenSettings = { ...DEFAULT_GEN, biome: 'dungeon', width: 44, height: 30, rooms: 8, cryptDetail: .72, rocks: .22 };

export const TOMB_PRESET: GenSettings = { ...STARTER_CRYPT, dungeonArchetype: 'tomb', dungeonLevels: 1 };

export const DEFAULT_RENDER: RenderSettings = {
  cellSize: 40,
  showGrid: true,
  gridType: 'square',
  gridOpacity: 0.38,
  gridColor: '#e5d9b9',
  shading: true,
  texture: true,
  wallThickness: 0.34,
  showTrees: true,
  showRocks: true,
  showStructures: true,
  showChests: true,
  showRoofs: true,
  showCivic: true,
  showCrypt: true,
  showSecrets: true,
  showDebug: false,
  showDecor: true,
  vignette: true,
};

export interface Preset {
  name: string;
  gen: Partial<GenSettings>;
}

export function settingsForPreset(preset: Preset, seed: number): GenSettings {
  return { ...DEFAULT_GEN, ...preset.gen, seed };
}

export const PRESETS: Preset[] = [
  {
    name: 'Лесная опушка',
    gen: { biome: 'forest', sceneArchetype: 'glade', roughness: 0.5, waterLevel: 0.32, vegetation: 0.7, rocks: 0.3, structures: 1, ruined: false, river: false, road: true },
  },
  {
    name: 'Развалины у дороги',
    gen: { biome: 'plains', sceneArchetype: 'forest_ruins', roughness: 0.35, waterLevel: 0.25, vegetation: 0.4, rocks: 0.4, structures: 3, ruined: true, river: false, road: true },
  },
  {
    name: 'Гиблая топь',
    gen: { biome: 'swamp', sceneArchetype: 'swamp_islands', roughness: 0.6, waterLevel: 0.42, vegetation: 0.7, rocks: 0.2, structures: 1, ruined: true, river: true, road: false },
  },
  {
    name: 'Оазис',
    gen: { biome: 'desert', sceneArchetype: 'oasis', roughness: 0.45, waterLevel: 0.45, vegetation: 0.5, rocks: 0.6, structures: 1, ruined: true, river: false, road: false },
  },
  {
    name: 'Перевал',
    gen: { biome: 'snow', sceneArchetype: 'mountain_pass', roughness: 0.7, waterLevel: 0.3, vegetation: 0.5, rocks: 0.6, structures: 1, ruined: false, river: false, road: true },
  },
  {
    name: 'Грибная пещера',
    gen: { biome: 'cave', mushroomColonies: true, roughness: 0.5, waterLevel: 0.4, vegetation: 0.8, rocks: 0.35, caveOpenness: 0.5 },
  },
  {
    name: 'Склеп',
    gen: TOMB_PRESET,
  },
  {
    name: 'Деревня у брода',
    gen: {
      biome: 'village',
      settlement: 'village',
      settlementType: 'large_village',
      width: 56,
      height: 38,
      density: 0.62,
      vegetation: 0.65,
      rocks: 0.25,
      river: true,
      road: true,
      publicSpaces: true,
    },
  },
  {
    name: 'Торговый город',
    gen: { ...STARTER_SETTLEMENT, settlementType: 'trade_town', width: 100, height: 80, mapSizeProfile: 'standard', density: 0.68 },
  },
  {
    name: 'Портовый город',
    gen: { ...STARTER_SETTLEMENT, settlementType: 'port', width: 100, height: 80, mapSizeProfile: 'standard', density: 0.68 },
  },
  {
    name: 'Укреплённый город',
    gen: { ...STARTER_SETTLEMENT, settlementType: 'fortified_town', settlementLayout: 'compact', settlementCharacter: 'military',
      marketArchetype: 'village', river: false, density: 0.8 },
  },
  {
    name: 'Крупный город (Large)',
    gen: { ...STARTER_SETTLEMENT, settlementType: 'small_city', width: 160, height: 120, mapSizeProfile: 'large', density: 0.7 },
  },
  {
    name: 'Столица (Epic)',
    gen: { ...STARTER_SETTLEMENT, settlementType: 'large_city', marketArchetype: 'bazaar', width: 200, height: 160, mapSizeProfile: 'epic', density: 0.72 },
  },
];
