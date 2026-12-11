import { getTanningEstimate, TanningEstimateInput } from './tanningModel';

describe('tanningModel', () => {
  const baseInput: TanningEstimateInput = {
    uvIndex: 5,
    clearSkyUvIndex: 5,
    cloudCover: 0,
    baselineSkinTone: 'medium',
    currentTanBaseline: 'Little/no tan',
    exposureMode: 'direct_sun',
    directRadiation: 800,
    diffuseRadiation: 200,
  };

  it('handles UV 0 (nighttime)', () => {
    const res = getTanningEstimate({ ...baseInput, uvIndex: 0, clearSkyUvIndex: 0, directRadiation: 0, diffuseRadiation: 0 });
    expect(res.minMinutes).toBeNull();
    expect(res.label).toContain('No tanning response expected');
  });

  it('handles UV 2 (very low)', () => {
    const res = getTanningEstimate({ ...baseInput, uvIndex: 2, clearSkyUvIndex: 2 });
    expect(res.minMinutes).toBeNull();
    expect(res.label).toContain('Low tanning potential');
  });

  it('handles UV 5 (moderate)', () => {
    const res = getTanningEstimate({ ...baseInput, uvIndex: 5 });
    expect(res.minMinutes).toBeGreaterThan(0);
    expect(res.maxMinutes).toBeGreaterThanOrEqual(res.minMinutes!);
    expect(res.label).not.toContain('safe');
  });

  it('handles UV 8 (very high)', () => {
    const res = getTanningEstimate({ ...baseInput, uvIndex: 8 });
    expect(res.minMinutes).toBeGreaterThan(0);
    expect(res.maxMinutes).toBeGreaterThanOrEqual(res.minMinutes!);
    expect(res.label).not.toContain('safe');
  });

  it('handles UV 11 (extreme)', () => {
    const res = getTanningEstimate({ ...baseInput, uvIndex: 11 });
    expect(res.minMinutes).toBeGreaterThan(0);
    expect(res.maxMinutes).toBeGreaterThanOrEqual(res.minMinutes!);
    expect(res.label).not.toContain('safe');
  });

  it('tests every skin tone without throwing or NaN', () => {
    const tones = ['very_light', 'light', 'light_medium', 'medium', 'medium_brown', 'deep_brown', 'very_deep'];
    for (const tone of tones) {
      const res = getTanningEstimate({ ...baseInput, uvIndex: 6, baselineSkinTone: tone });
      expect(res.minMinutes).toBeGreaterThan(0);
      expect(res.minMinutes).not.toBeNaN();
    }
  });

  it('tests every tan baseline without throwing or NaN', () => {
    const tans = ['Little/no tan', 'Mild tan', 'Moderate tan', 'Significant tan'];
    let prevMin = 0;
    for (const tan of tans) {
      const res = getTanningEstimate({ ...baseInput, uvIndex: 6, currentTanBaseline: tan });
      expect(res.minMinutes).toBeGreaterThan(0);
      expect(res.minMinutes).not.toBeNaN();
      // Darker tan should modestly increase the time required (reduce incremental response)
      if (prevMin > 0) {
        expect(res.minMinutes! + res.maxMinutes!).toBeGreaterThanOrEqual(prevMin);
      }
      prevMin = res.minMinutes! + res.maxMinutes!;
    }
  });

  it('ensures shade is never faster than direct sun under identical conditions', () => {
    const direct = getTanningEstimate({ ...baseInput, uvIndex: 6, exposureMode: 'direct_sun' });
    const shade = getTanningEstimate({ ...baseInput, uvIndex: 6, exposureMode: 'outdoor_shade' });
    
    // Shade requires MORE minutes (slower) than direct sun
    if (shade.minMinutes !== null && direct.minMinutes !== null) {
      expect(shade.minMinutes).toBeGreaterThanOrEqual(direct.minMinutes);
    }
  });

  it('handles missing optional radiation data', () => {
    const res = getTanningEstimate({ ...baseInput, directRadiation: undefined, diffuseRadiation: undefined, exposureMode: 'outdoor_shade', uvIndex: 10 });
    expect(res.minMinutes).toBeGreaterThan(0);
    expect(res.maxMinutes).toBeGreaterThanOrEqual(res.minMinutes!);
  });

  it('handles extreme cloud cover (100% diffuse)', () => {
    const res = getTanningEstimate({ ...baseInput, cloudCover: 100, directRadiation: 0, diffuseRadiation: 500, exposureMode: 'outdoor_shade', uvIndex: 10 });
    expect(res.confidence).toBe('low');
    expect(res.minMinutes).toBeGreaterThan(0);
  });

  it('handles zero radiation', () => {
    const res = getTanningEstimate({ ...baseInput, directRadiation: 0, diffuseRadiation: 0, exposureMode: 'outdoor_shade', uvIndex: 10 });
    expect(res.minMinutes).toBeGreaterThan(0);
  });

  it('never outputs safe', () => {
    const res = getTanningEstimate({ ...baseInput, uvIndex: 5 });
    expect(res.label.toLowerCase()).not.toContain('safe');
    expect(res.explanation.toLowerCase()).not.toContain('safe');
  });

  it('never has negative minutes or min > max', () => {
    const res = getTanningEstimate({ ...baseInput, uvIndex: 10 });
    expect(res.minMinutes).toBeGreaterThanOrEqual(0);
    expect(res.maxMinutes).toBeGreaterThanOrEqual(res.minMinutes!);
  });
});
