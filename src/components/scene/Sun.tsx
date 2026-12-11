import type { UVCategory } from "@/utils/uvState";

type SunProps = {
  uvIndex: number;
  uvCategory: UVCategory;
};

export default function Sun({ uvIndex, uvCategory }: SunProps) {
  const isNight = uvCategory === "NIGHT";

  if (isNight) {
    // Moon
    return (
      <div className="absolute top-12 right-16 w-20 h-20 transition-all duration-1000">
        <div className="w-full h-full bg-yellow-100 rounded-full shadow-[0_0_30px_rgba(255,255,200,0.4)]" />
        {/* Moon craters */}
        <div className="absolute top-3 left-5 w-4 h-4 bg-yellow-200/40 rounded-full" />
        <div className="absolute top-8 left-10 w-3 h-3 bg-yellow-200/30 rounded-full" />
      </div>
    );
  }

  // Sun gets visually more intense with higher UV
  const scale = 1 + uvIndex / 20;
  const glowOpacity = Math.min(1, 0.4 + uvIndex / 15);
  const isExtreme = uvCategory === "EXTREME";

  return (
    <div
      className="absolute top-12 right-16 w-24 h-24 transition-transform duration-1000 ease-in-out"
      style={{ transform: `scale(${scale})` }}
    >
      {/* Outer glow */}
      <div
        className={`absolute -inset-4 rounded-full blur-xl transition-opacity duration-1000 ${
          isExtreme ? "bg-red-300" : "bg-yellow-300"
        }`}
        style={{ opacity: glowOpacity }}
      />
      {/* Main sun body */}
      <div
        className={`absolute inset-0 rounded-full shadow-[0_0_60px_rgba(253,224,71,0.8)] transition-colors duration-1000 ${
          isExtreme ? "bg-orange-400" : "bg-yellow-300"
        }`}
      />
      {/* Inner highlight */}
      <div className="absolute inset-3 bg-yellow-100 rounded-full blur-sm opacity-80" />

      {/* Pulsing rays for extreme */}
      {isExtreme && (
        <div className="absolute -inset-8 rounded-full border-4 border-orange-400/30 animate-ping" />
      )}
    </div>
  );
}
