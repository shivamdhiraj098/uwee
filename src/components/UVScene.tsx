"use client";

import { getUVCategory, isNightTime } from "@/utils/uvState";
import { getUVSeverity, getUVColors } from "@/utils/uv";

import Environment from "./scene/Environment";
import Sun from "./scene/Sun";
import Clouds from "./scene/Clouds";
import TanningEstimate from "./TanningEstimate";

type EnvironmentalData = {
  uvIndex: number;
  uvIndexClearSky: number;
  cloudCover: number;
  weatherCode: number;
  directRadiation: number;
  diffuseRadiation: number;
  dni: number;
  sunrise: string;
  sunset: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  locationName: string;
};

type ProfileData = {
  baselineSkinTone: string | null;
  currentTanBaseline: string | null;
};

type UVSceneProps = {
  data: EnvironmentalData;
  profile: ProfileData;
};

export default function UVScene({ data, profile }: UVSceneProps) {
  const night = isNightTime(data.sunrise, data.sunset);
  const uvState = getUVCategory(data.uvIndex, night);
  const { color } = getUVSeverity(data.uvIndex);
  const colors = getUVColors(night ? "night" : color);

  // Timestamp freshness
  const updateTime = new Date(data.timestamp);
  const now = new Date();
  const diffMinutes = Math.max(
    0,
    Math.round((now.getTime() - updateTime.getTime()) / 60000)
  );
  const freshness = diffMinutes === 0 ? "Just now" : `${diffMinutes}m ago`;

  return (
    <div
      className={`relative w-full min-h-[100dvh] bg-gradient-to-b ${colors.skyGradient} flex flex-col items-center overflow-hidden font-sans transition-colors duration-1000`}
    >
      {/* Environment: sky, stars, ground */}
      <Environment uvCategory={uvState.category} skyGradient={colors.skyGradient} />

      {/* Clouds */}
      <Clouds cloudCover={data.cloudCover} />

      {/* Sun / Moon */}
      <Sun uvIndex={data.uvIndex} uvCategory={uvState.category} />

      {/* UV Information — dominant */}
      <div className="relative z-20 mt-16 sm:mt-20 flex flex-col items-center px-4">
        <h2 className="text-xs uppercase tracking-[0.25em] text-white/60 font-semibold mb-1">
          Current UV Index
        </h2>
        <div
          className={`text-7xl sm:text-8xl md:text-9xl font-black drop-shadow-sm tracking-tighter ${
            night ? colors.text : colors.text
          }`}
        >
          {night ? "0" : data.uvIndex.toFixed(1)}
        </div>
        <div
          className={`mt-2 px-5 py-1.5 rounded-full ${colors.bg} text-white font-bold tracking-widest shadow-md text-sm`}
        >
          {uvState.label}
        </div>

        <div className="mt-8 w-full max-w-sm">
          {night ? (
            <div className="bg-slate-900/60 backdrop-blur-md border border-indigo-500/30 rounded-2xl p-6 text-center shadow-2xl flex flex-col items-center justify-center space-y-3">
              <span className="text-3xl">ðŸŒ™</span>
              <h3 className="text-indigo-100 font-bold tracking-widest uppercase text-sm">
                Moonlight
              </h3>
              <p className="text-indigo-200/80 text-xs leading-relaxed font-medium">
                The sun has set. Zero UV rays detected. <br />
                <span className="text-indigo-100 font-semibold mt-1 block">Go roam the city.</span>
              </p>
            </div>
          ) : (
            <TanningEstimate
              uvIndex={data.uvIndex}
              clearSkyUvIndex={data.uvIndexClearSky}
              baselineSkinTone={profile.baselineSkinTone}
              currentTanBaseline={profile.currentTanBaseline}
              cloudCover={data.cloudCover}
              directRadiation={data.directRadiation}
              diffuseRadiation={data.diffuseRadiation}
            />
          )}
        </div>
      </div>

      {/* Bottom info card */}
      <div className="absolute bottom-4 w-full px-4 max-w-sm z-30">
        <div className="bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-xl flex flex-col items-center space-y-1.5 border border-white/50">
          <div className="flex items-center space-x-2 text-slate-800">
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span className="font-semibold text-sm truncate">
              {data.locationName}
            </span>
          </div>

          <div className="flex space-x-4 text-xs text-slate-600 font-medium">
            <span>Cloud: {data.cloudCover}%</span>
            <span>Clear-sky UV: {data.uvIndexClearSky.toFixed(1)}</span>
          </div>

          <div className="text-[10px] text-slate-400">Updated {freshness}</div>
        </div>
      </div>
    </div>
  );
}
