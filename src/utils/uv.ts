export function getUVSeverity(uvIndex: number) {
  if (uvIndex < 3) return { label: "LOW", color: "green" };
  if (uvIndex < 6) return { label: "MODERATE", color: "yellow" };
  if (uvIndex < 8) return { label: "HIGH", color: "orange" };
  if (uvIndex < 11) return { label: "VERY HIGH", color: "red" };
  return { label: "EXTREME", color: "purple" };
}

// Maps the color family to Tailwind CSS classes
export function getUVColors(color: string) {
  switch (color) {
    case "green":
      return {
        text: "text-green-600",
        bg: "bg-green-500",
        bgSoft: "bg-green-100",
        skyGradient: "from-sky-300 to-green-100",
      };
    case "yellow":
      return {
        text: "text-yellow-600",
        bg: "bg-yellow-500",
        bgSoft: "bg-yellow-100",
        skyGradient: "from-sky-400 to-yellow-100",
      };
    case "orange":
      return {
        text: "text-orange-600",
        bg: "bg-orange-500",
        bgSoft: "bg-orange-100",
        skyGradient: "from-sky-500 to-orange-200",
      };
    case "red":
      return {
        text: "text-red-600",
        bg: "bg-red-500",
        bgSoft: "bg-red-100",
        skyGradient: "from-sky-600 to-red-200",
      };
    case "purple":
      return {
        text: "text-purple-600",
        bg: "bg-purple-500",
        bgSoft: "bg-purple-100",
        skyGradient: "from-purple-900 to-purple-300", // Extreme UV sky
      };
    case "night":
      return {
        text: "text-indigo-300",
        bg: "bg-indigo-800",
        bgSoft: "bg-indigo-900",
        skyGradient: "from-slate-950 to-indigo-950",
      };
    default:
      return {
        text: "text-slate-600",
        bg: "bg-slate-500",
        bgSoft: "bg-slate-100",
        skyGradient: "from-sky-400 to-sky-100",
      };
  }
}
