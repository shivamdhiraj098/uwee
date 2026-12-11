// Tanning Estimate Model
// Architecture for personalized UV response estimation.
//
// SCIENTIFIC DISCLAIMER: 
// The UV Index is erythemally weighted (measuring sunburn risk, not melanogenesis).
// This heuristic model provides an *illustrative approximation* based on base skin tone and UV intensity.
// It DOES NOT calculate exact melanin production, exact percentage increase in melanin, exact days to de-tan, 
// exact skin-color changes, or exact DNA damage.
// Tanning is a biological response to UV damage. There is no "safe tanning time".

export type ExposureMode = "direct_sun" | "outdoor_shade";

export interface TanningEstimateInput {
  uvIndex: number;
  clearSkyUvIndex: number;
  cloudCover: number;
  directRadiation?: number;
  diffuseRadiation?: number;
  baselineSkinTone: string;
  currentTanBaseline: string;
  exposureMode: ExposureMode;
}

export interface TanningEstimateResult {
  minMinutes: number | null;
  maxMinutes: number | null;
  confidence: "low" | "moderate";
  label: string;
  explanation: string;
}

// Skin tone base doses (heuristic minutes at UV 5)
// Note: Lighter skin generally has a lower threshold for UV injury. 
// Darker skin generally has greater baseline pigmentation and faster visible immediate pigment darkening (IPD).
// 'very_deep' and 'deep_brown' will show tanning response quicker than lighter tones which may simply burn.
// All skin tones can experience UV damage.
const SKIN_TONE_BASE_MINUTES_AT_UV5: Record<string, number> = {
  "very_light": 50,
  "light": 45,
  "light_medium": 40,
  "medium": 35,
  "medium_brown": 30,
  "deep_brown": 25,
  "very_deep": 25,
};

// Modifiers for current tan baseline
// A darker current tan modestly reduces the estimated incremental visible-darkening response.
// It does NOT provide meaningful protection against UV damage.
const TAN_MODIFIERS: Record<string, number> = {
  "Little/no tan": 1.0,
  "Mild tan": 1.15,
  "Moderate tan": 1.3,
  "Significant tan": 1.5,
};

export function getTanningEstimate(input: TanningEstimateInput): TanningEstimateResult {
  // Nighttime check (no UV, no clear sky UV)
  if (input.uvIndex === 0 && input.clearSkyUvIndex === 0) {
    return {
      minMinutes: null,
      maxMinutes: null,
      confidence: "low",
      label: "No tanning response expected from current outdoor UV conditions.",
      explanation: "Nighttime or zero UV.",
    };
  }

  const baseMinsAtUV5 = SKIN_TONE_BASE_MINUTES_AT_UV5[input.baselineSkinTone] || 40;
  const baseDose = baseMinsAtUV5 * 5.0; // "Dose" unit is purely heuristic (UV * minutes)

  const tanModifier = TAN_MODIFIERS[input.currentTanBaseline] || 1.0;
  const targetDose = baseDose * tanModifier;

  let minUV: number;
  let maxUV: number;

  if (input.exposureMode === "direct_sun") {
    // Direct sun uses the environmental UV Index
    minUV = input.uvIndex * 0.85;
    maxUV = input.uvIndex * 1.15;
  } else {
    // Outdoor shade heuristic
    // Shade is NOT a universal 50% reduction. Diffuse and reflected UV can reach exposed skin.
    let factorMin = 0.20;
    let factorMax = 0.50;

    // Adjust shade attenuation if solar radiation data is available
    if (input.directRadiation !== undefined && input.diffuseRadiation !== undefined) {
      const totalRad = input.directRadiation + input.diffuseRadiation;
      if (totalRad > 0) {
        const diffuseRatio = input.diffuseRadiation / totalRad;
        // If mostly diffuse (cloudy), shade blocks less relative UV because UV is scattering from everywhere
        factorMin = 0.20 + (0.30 * diffuseRatio); // ranges 0.20 to 0.50
        factorMax = 0.40 + (0.40 * diffuseRatio); // ranges 0.40 to 0.80
      }
    }

    minUV = input.uvIndex * factorMin;
    maxUV = input.uvIndex * factorMax;
  }

  if (maxUV <= 0) {
    return {
      minMinutes: null,
      maxMinutes: null,
      confidence: "low",
      label: "Very low tanning potential",
      explanation: "UV levels are negligible.",
    };
  }

  const avgUV = (minUV + maxUV) / 2;

  // Very low UV logic
  if (avgUV < 1.0) {
    return {
      minMinutes: null,
      maxMinutes: null,
      confidence: "low",
      label: "Very low tanning potential",
      explanation: "UV levels are negligible.",
    };
  }

  if (avgUV < 3.0) {
    return {
      minMinutes: null,
      maxMinutes: null,
      confidence: "low",
      label: "Low tanning potential under current conditions",
      explanation: "UV levels are low. Tanning response is slow and highly variable.",
    };
  }

  // Calculate estimated minutes (inversely proportional to effective UV)
  const minTimeRaw = targetDose / maxUV;
  const maxTimeRaw = targetDose / minUV;

  let minMins = Math.floor(minTimeRaw / 5) * 5;
  let maxMins = Math.ceil(maxTimeRaw / 5) * 5;

  // Sanity bounding
  if (minMins < 5) minMins = 5;
  if (maxMins < minMins + 10) maxMins = minMins + 15; // wide uncertainty band

  // Confidence is lower for shade or heavily cloudy conditions
  let confidence: "low" | "moderate" = "moderate";
  if (input.cloudCover > 40 || input.exposureMode === "outdoor_shade") {
    confidence = "low";
  }

  let formattedLabel = `${minMins}–${maxMins} min`;
  if (maxMins >= 120) {
    maxMins = 120; // Cap presentation to avoid absurdly huge numbers
    if (minMins >= 120) {
      formattedLabel = `120+ min`;
    } else {
      formattedLabel = `${minMins}–120+ min`;
    }
  }

  return {
    minMinutes: minMins,
    maxMinutes: maxMins,
    confidence,
    label: formattedLabel,
    explanation: "Illustrative heuristic estimate.",
  };
}
