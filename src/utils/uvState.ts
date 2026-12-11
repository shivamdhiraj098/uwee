// UV State Machine — single source of truth for UV categories and transitions.
// Animation controllers react to state CHANGES, not raw UV number changes.

export type UVCategory = "LOW" | "MODERATE" | "HIGH" | "VERY_HIGH" | "EXTREME" | "NIGHT";

export type UVStateInfo = {
  category: UVCategory;
  label: string;
  description: string;
  rangeLabel: string;
};

/**
 * Determines the semantic UV category from a raw UV index value,
 * accounting for day/night.
 *
 * @param uvIndex - Current UV index from Open-Meteo
 * @param isNight - Whether the current time is between sunset and sunrise
 */
export function getUVCategory(uvIndex: number, isNight: boolean): UVStateInfo {
  if (isNight) {
    return {
      category: "NIGHT",
      label: "Night",
      description: "The sun is below the horizon. No UV exposure.",
      rangeLabel: "—",
    };
  }

  if (uvIndex < 3) {
    return {
      category: "LOW",
      label: "LOW",
      description: "Minimal UV exposure. Safe to enjoy the outdoors.",
      rangeLabel: "0–2",
    };
  }
  if (uvIndex < 6) {
    return {
      category: "MODERATE",
      label: "MODERATE",
      description: "UV is noticeable. Consider shade during midday.",
      rangeLabel: "3–5",
    };
  }
  if (uvIndex < 8) {
    return {
      category: "HIGH",
      label: "HIGH",
      description: "Strong UV. Seek shade and limit direct exposure.",
      rangeLabel: "6–7",
    };
  }
  if (uvIndex < 11) {
    return {
      category: "VERY_HIGH",
      label: "VERY HIGH",
      description: "Very strong UV. Avoid prolonged outdoor exposure.",
      rangeLabel: "8–10",
    };
  }
  return {
    category: "EXTREME",
    label: "EXTREME",
    description: "Extreme UV. Unprotected skin can burn in minutes.",
    rangeLabel: "11+",
  };
}

/**
 * Determines if the current local time is nighttime based on
 * sunrise/sunset strings from Open-Meteo (ISO 8601 format).
 */
export function isNightTime(sunrise: string, sunset: string): boolean {
  if (!sunrise || !sunset) return false;

  const now = new Date();
  const sunriseDate = new Date(sunrise);
  const sunsetDate = new Date(sunset);

  return now < sunriseDate || now > sunsetDate;
}
