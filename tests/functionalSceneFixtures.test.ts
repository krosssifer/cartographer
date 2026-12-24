import { describe, expect, it } from 'vitest';
import fixture from './fixtures/functional-scene-problems.json';
import { buildTypedPlan } from '../src/lib/gen/settlementPlanner';
import { generateMap } from '../src/lib/generator';
import { DEFAULT_GEN } from '../src/lib/presets';
import { FUNCTIONAL_SCENES } from '../src/lib/gen/urban/scenes';
import type { SettlementTypeId } from '../src/lib/gen/settlementTypes';
import type { SettlementStyle } from '../src/lib/types';

describe('reproducible scene placement problems', () => {
  for (const c of fixture.cases) it(c.id, () => {
    const style = c.style as SettlementStyle;
    const settings = { ...DEFAULT_GEN, ...fixture.settings, biome: style, settlement: style, settlementType: c.settlementType as SettlementTypeId, seed: c.seed };
    const plan = buildTypedPlan(settings, style, true);
    const map = generateMap(settings);
    expect(map.plan?.settlement?.dressing?.scenesPlaced).toBeGreaterThan(0);
    const index = plan.placedPlots.findIndex((p) => p?.id === c.plotId);
    const plot = plan.placedPlots[index]!;
    expect(plan.plots[index].role).toBe(c.buildingRole);
    expect(plot.fn).toBe(c.plotFunction);
    expect(plot.yardRect).toEqual(c.yard);
    const variants = FUNCTIONAL_SCENES.find((scene) => scene.id === c.scene)!.variants;
    expect(variants.map((variant) => variant.id)).toEqual([...c.variants, 'alcove']);
    const failure = plan.report.debug?.sceneFailures?.find((item) => item.plotId === c.plotId);
    const group = plan.functionalScenes.find((item) => item.placement.plotId === c.plotId);
    if (c.id === 'city-warehouse-too-small') {
      // The temple district still forbids a loading yard.
      expect(plot.districtType).toBe('temple');
      expect(group).toBeUndefined();
      expect(failure?.reason).toBe('districtMismatch');
      expect(failure?.trace?.inapplicable).toContain(c.scene);
      expect(failure?.trace?.rotations.filter((row) => row.sceneId === c.scene)).toHaveLength(0);
    } else {
      expect(failure).toBeUndefined();
      expect(group?.placement.sceneId).toBe(c.scene);
      expect(map.civic).toEqual(expect.arrayContaining(group!.items));
      expect(group!.placement.access.length).toBeGreaterThan(0);
      if (c.scene === 'blacksmith') expect(group?.placement.variantId).toBe('alcove');
    }
    const withoutDecor = buildTypedPlan({ ...settings, urbanDressing: 0 }, style);
    expect(withoutDecor.functionalScenes).toHaveLength(0);
    const geometry = (p: typeof plan) => p.plots.map(({ x, y, w, h, door, role }) => ({ x, y, w, h, door, role }));
    expect(geometry(withoutDecor)).toEqual(geometry(plan));
    expect(withoutDecor.road).toEqual(plan.road);
    expect(withoutDecor.market?.plan).toEqual(plan.market?.plan);
  }, 20000);
});
