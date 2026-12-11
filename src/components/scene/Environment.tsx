import type { UVCategory } from "@/utils/uvState";

type EnvironmentProps = {
  uvCategory: UVCategory;
  skyGradient: string;
};

export default function Environment({ uvCategory, skyGradient }: EnvironmentProps) {
  const isNight = uvCategory === "NIGHT";

  return (
    <>
      {/* Sky — handled by parent container gradient */}

      {/* Stars — only visible at night */}
      {isNight && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
              style={{
                top: `${5 + (i * 37) % 45}%`,
                left: `${3 + (i * 53) % 95}%`,
                opacity: 0.3 + (i % 5) * 0.15,
                animationDelay: `${(i * 400) % 3000}ms`,
                animationDuration: `${2000 + (i % 4) * 1000}ms`,
              }}
            />
          ))}
        </div>
      )}

    </>
  );
}
