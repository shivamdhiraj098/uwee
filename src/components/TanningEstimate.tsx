"use client";

import {
  getTanningEstimate,
} from "@/utils/tanningModel";

type TanningEstimateProps = {
  uvIndex: number;
  clearSkyUvIndex: number;
  baselineSkinTone: string | null;
  currentTanBaseline: string | null;
  cloudCover: number;
  directRadiation?: number;
  diffuseRadiation?: number;
};

export default function TanningEstimate({
  uvIndex,
  clearSkyUvIndex,
  baselineSkinTone,
  currentTanBaseline,
  cloudCover,
  directRadiation,
  diffuseRadiation,
}: TanningEstimateProps) {
  if (!baselineSkinTone || !currentTanBaseline) {
    return null;
  }

  const directResult = getTanningEstimate({
    uvIndex,
    clearSkyUvIndex,
    baselineSkinTone,
    currentTanBaseline,
    exposureMode: "direct_sun",
    cloudCover,
    directRadiation,
    diffuseRadiation,
  });

  const shadeResult = getTanningEstimate({
    uvIndex,
    clearSkyUvIndex,
    baselineSkinTone,
    currentTanBaseline,
    exposureMode: "outdoor_shade",
    cloudCover,
    directRadiation,
    diffuseRadiation,
  });

  return (
    <div className="w-full space-y-3">
      {/* Two estimate cards side by side */}
      <div className="grid grid-cols-2 gap-2">
        {/* Direct Sun */}
        <div className="p-3 rounded-xl border bg-amber-50/90 border-amber-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1 mb-1">
              <span className="text-sm">☀️</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                Direct Sun
              </span>
            </div>
            <p className="text-[10px] text-slate-500 mb-1 leading-tight">Estimated tanning-response window</p>
          </div>
          <p className={`text-sm font-bold ${directResult.minMinutes ? 'text-amber-800' : 'text-slate-600'}`}>
            {directResult.label}
          </p>
        </div>

        {/* Outdoor Shade */}
        <div className="p-3 rounded-xl border bg-green-50/90 border-green-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1 mb-1">
              <span className="text-sm">🌳</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-green-700">
                Outdoor Shade
              </span>
            </div>
            <p className="text-[10px] text-slate-500 mb-1 leading-tight">Estimated tanning-response window</p>
          </div>
          <p className={`text-sm font-bold ${shadeResult.minMinutes ? 'text-green-800' : 'text-slate-600'}`}>
            {shadeResult.label}
          </p>
        </div>
      </div>

      {/* Shade Explanation */}
      <div className="bg-white/40 backdrop-blur-sm border border-white/30 rounded-lg p-2.5 flex items-start gap-2">
        <svg className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-[10px] text-slate-600 leading-tight">
          Shade blocks much of the direct sunlight, but diffuse and reflected UV can still reach exposed skin. 
          <span className="block mt-1 text-[9px] text-slate-500">
            Shade protection varies substantially depending on the environment.
          </span>
        </p>
      </div>

      {/* Very High UV Warning */}
      {uvIndex >= 8 && (
        <div className="bg-red-50/95 border border-red-200 rounded-lg p-2.5 flex items-start gap-2 shadow-sm">
          <svg className="w-4 h-4 text-red-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-[10px] text-red-800 leading-tight font-medium">
            High UV exposure. Tanning is a biological response to UV damage, not a safety threshold.
          </p>
        </div>
      )}

      {/* Delayed Tanning Info & Disclaimer */}
      <div className="text-center space-y-1">
        <p className="text-[9px] text-white/80 leading-tight">
          Visible tanning can develop after exposure rather than appearing immediately.
        </p>
        <p className="text-[8px] text-white/60 leading-tight">
          Illustrative estimate based on current UV conditions, skin tone and current tan. Individual response varies.
        </p>
      </div>
    </div>
  );
}
