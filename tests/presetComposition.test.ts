import { describe, expect, it } from 'vitest';
import { generateMap } from '../src/lib/generator';
import { DEFAULT_GEN, PRESETS, settingsForPreset, STARTER_CRYPT } from '../src/lib/presets';
import { canTraverse } from '../src/lib/gen/validate';

const seeds = [1337, 42, 777];
const preset = (name: string, seed: number) => settingsForPreset(PRESETS.find(p => p.name === name)!, seed);
const complex = (dungeonArchetype: string, seed: number, width = 64, height = 46) =>
  generateMap({ ...STARTER_CRYPT, seed, width, height, rooms: 10, dungeonLevels: 1, dungeonArchetype });

describe('preset composition', () => {
  it('creates independent settings, including dimensions and optional modes', () => {
    const city = preset('Торговый город', 42);
    city.dungeonWallsOnly = true;
    const oasis = preset('Оазис', 777);
    expect(oasis).toMatchObject({ width: DEFAULT_GEN.width, height: DEFAULT_GEN.height, seed: 777 });
    expect(oasis.settlementType).toBeUndefined();
    expect(oasis.dungeonWallsOnly).toBeUndefined();
    expect(preset('Торговый город', 42).dungeonWallsOnly).toBeUndefined();
  });

  it.each(seeds)('checks actual access to overland sites without requiring extra trails at seed %i', seed => {
    for (const entry of PRESETS.filter(p => p.gen.sceneArchetype && p.gen.sceneArchetype !== 'auto')) {
      const map = generateMap(settingsForPreset(entry, seed));
      expect(map.plan!.report!.warnings, entry.name).toEqual([]);
    }
  });

  it.each(seeds)('keeps an inland lake and a river crossing at seed %i', seed => {
    const oasis = generateMap(preset('Оазис', seed));
    const wet = oasis.cells.flat().filter(c => c.terrain === 'water' || c.terrain === 'deepWater');
    expect(wet.length).toBeGreaterThan(20);
    expect(oasis.plan?.archetype?.landscape?.rivers).toBe(0);
    const village = generateMap(preset('Деревня у брода', seed));
    expect(village.plan?.settlement?.type).toBe('large_village');
    expect(village.plan?.settlement?.bridges).toBeGreaterThan(0);
  });

  it.each(seeds)('keeps complete yards at the actual preset density at seed %i', seed => {
    for (const name of ['Торговый город', 'Укреплённый город', 'Портовый город']) {
      const report = generateMap(preset(name, seed)).plan!.settlement!;
      const scenes = report.debug!.scenes!;
      expect(scenes.length, name).toBeGreaterThanOrEqual(3);
      expect(report.dressing?.scenesPlaced).toBe(scenes.length);
      expect(report.dressing?.scenePlotsAttempted).toBe(scenes.length + report.debug!.sceneFailures!.length);
      expect(scenes.every(s => s.parts.length && s.access.length)).toBe(true);
    }
  });

  it.each(seeds)('allows shallow dungeon water but starts on dry ground at seed %i', seed => {
    const sewer = complex('sewer', seed);
    const { spawn, report } = sewer.plan!;
    expect(sewer.cells[spawn!.y][spawn!.x].terrain).toBe('floor');
    expect(report!.ok).toBe(true);
    expect(report!.stats.reachable).toBe(report!.stats.floor);
    expect(canTraverse(sewer, 'water')).toBe(true);
    expect(canTraverse(sewer, 'deepWater')).toBe(false);
    expect(canTraverse({ ...sewer, biome: 'cave' }, 'water')).toBe(false);
  });

  it('scales the ceremonial hall and retains a furnished throne room', () => {
    const counts = [[44, 30], [64, 46], [90, 64]].map(([width, height]) => {
      const map = complex('fortress', 42, width, height);
      const quality = map.plan!.report!.dungeonDressing!;
      expect(quality.errors).toEqual([]);
      expect(quality.rooms.find(r => r.purpose === 'throne')?.scenes).toBeGreaterThan(0);
      const hall = map.crypt!.filter(item => item.dungeonScene?.purpose === 'hall');
      const aisle = hall.filter(item => item.dungeonScene?.slot === 'aisle');
      expect(aisle.length % 2).toBe(0);
      return hall.length;
    });
    expect(counts[1]).toBeGreaterThan(counts[0]);
    expect(counts[2]).toBeGreaterThan(counts[1]);
  });
});
