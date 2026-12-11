type CloudsProps = {
  cloudCover: number;
};

export default function Clouds({ cloudCover }: CloudsProps) {
  if (cloudCover < 10) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Cloud 1 — drifts right */}
      {cloudCover >= 10 && (
        <div
          className="absolute top-[8%] w-40 h-12 bg-white/60 rounded-full blur-[2px]"
          style={{
            animation: "drift-right 45s linear infinite",
            left: "-10%",
          }}
        />
      )}
      {/* Cloud 2 — drifts left, slower */}
      {cloudCover >= 30 && (
        <div
          className="absolute top-[18%] w-56 h-16 bg-white/50 rounded-full blur-[3px]"
          style={{
            animation: "drift-left 60s linear infinite",
            right: "-15%",
          }}
        />
      )}
      {/* Cloud 3 — mid-level drift */}
      {cloudCover >= 50 && (
        <div
          className="absolute top-[12%] w-48 h-14 bg-white/55 rounded-full blur-[2px]"
          style={{
            animation: "drift-right 55s linear infinite",
            animationDelay: "-20s",
            left: "-12%",
          }}
        />
      )}
      {/* Heavy overcast layer */}
      {cloudCover >= 75 && (
        <div
          className="absolute top-[5%] w-72 h-20 bg-white/40 rounded-full blur-lg"
          style={{
            animation: "drift-left 80s linear infinite",
            right: "-20%",
          }}
        />
      )}

      {/* CSS keyframes injected inline */}
      <style jsx>{`
        @keyframes drift-right {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(100vw + 100%)); }
        }
        @keyframes drift-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(-100vw - 100%)); }
        }
      `}</style>
    </div>
  );
}
