"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { completeOnboarding } from "./actions";

export default function OnboardingFlow() {
  const [step, setStep] = useState(1);
  const [baselineSkinTone, setBaselineSkinTone] = useState("");
  const [tanBaseline, setTanBaseline] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleNext = () => setStep(step + 1);

  const handleFinish = async () => {
    setLoading(true);
    
    const tryComplete = async () => {
      try {
        const res = await completeOnboarding(baselineSkinTone, tanBaseline);
        if (res && res.success) {
          // Hard redirect to ensure mobile browsers commit the cookie before navigation
          window.location.href = '/';
        } else {
          setLoading(false);
          alert(`Database Error: ${res?.error || "Unknown error"}`);
        }
      } catch (err: any) {
        setLoading(false);
        alert(`Request Failed: ${err.message}`);
      }
    };

    // Request location permission so the browser remembers it
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(tryComplete, tryComplete);
    } else {
      await tryComplete();
    }
  };

  const skinTones = [
    { id: "very_light", label: "Very light", color: "bg-[#f8e1d5]" },
    { id: "light", label: "Light", color: "bg-[#fcdab7]" },
    { id: "light_medium", label: "Light-medium", color: "bg-[#e6c1a1]" },
    { id: "medium", label: "Medium", color: "bg-[#d2a175]" },
    { id: "medium_brown", label: "Medium-brown", color: "bg-[#a6744c]" },
    { id: "deep_brown", label: "Deep brown", color: "bg-[#633a21]" },
    { id: "very_deep", label: "Very deep", color: "bg-[#382012]" }
  ];

  return (
    <div className="w-full max-w-md bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-xl border border-white/50 flex flex-col min-h-[400px]">
      
      {/* STEP 1: Welcome */}
      {step === 1 && (
        <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6 animate-in fade-in">
          <div className="w-16 h-16 bg-yellow-300 rounded-full shadow-[0_0_30px_rgba(253,224,71,0.8)] mb-2"></div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tighter">Welcome</h1>
          <p className="text-slate-600">Let's personalize your UV experience to help you stay safe in the sun.</p>
          <button
            onClick={handleNext}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-xl transition-colors mt-4"
          >
            Get Started
          </button>
        </div>
      )}

      {/* STEP 2: Skin Profile */}
      {step === 2 && (
        <div className="flex-1 flex flex-col space-y-6 animate-in slide-in-from-right-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">What's your natural skin tone?</h2>
            <p className="text-sm text-slate-500">Choose the closest match to your skin before significant tanning or recent sun exposure.</p>
          </div>
          <div className="space-y-2 flex-1 overflow-y-auto">
            {skinTones.map(option => (
              <button
                key={option.id}
                onClick={() => setBaselineSkinTone(option.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center gap-4 ${baselineSkinTone === option.id ? 'border-sky-500 bg-sky-50 text-sky-900' : 'border-slate-200 hover:border-sky-300 text-slate-700'}`}
              >
                <div className={`w-8 h-8 rounded-full border border-black/10 shadow-sm ${option.color}`}></div>
                <span className="font-medium">{option.label}</span>
              </button>
            ))}
          </div>
          <button
            onClick={handleNext}
            disabled={!baselineSkinTone}
            className="w-full bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors"
          >
            Next
          </button>
        </div>
      )}

      {/* STEP 3: Tan Baseline */}
      {step === 3 && (
        <div className="flex-1 flex flex-col space-y-6 animate-in slide-in-from-right-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Current tan</h2>
            <p className="text-sm text-slate-500">Do you currently have a base tan?</p>
          </div>
          <div className="space-y-2 flex-1">
            {[
              "Little/no tan",
              "Mild tan",
              "Moderate tan",
              "Significant tan"
            ].map(option => (
              <button
                key={option}
                onClick={() => setTanBaseline(option)}
                className={`w-full text-left p-4 rounded-xl border transition-colors ${tanBaseline === option ? 'border-sky-500 bg-sky-50 text-sky-900' : 'border-slate-200 hover:border-sky-300 text-slate-700'}`}
              >
                {option}
              </button>
            ))}
          </div>
          <button
            onClick={handleNext}
            disabled={!tanBaseline}
            className="w-full bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors"
          >
            Next
          </button>
        </div>
      )}

      {/* STEP 4: Location */}
      {step === 4 && (
        <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6 animate-in slide-in-from-right-4">
          <div className="w-16 h-16 bg-sky-100 text-sky-600 rounded-full flex items-center justify-center mb-2">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Location Access</h2>
          <p className="text-slate-600">We use your location to show the UV conditions around you. Your coordinates are never permanently stored.</p>
          <button
            onClick={handleFinish}
            disabled={loading}
            className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-sky-400 text-white font-bold py-3 rounded-xl transition-colors mt-4 shadow-lg shadow-sky-600/30"
          >
            {loading ? "Finishing..." : "Allow Location & Finish"}
          </button>
        </div>
      )}

    </div>
  );
}
