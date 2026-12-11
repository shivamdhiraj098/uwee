"use client";

import { useState, useEffect } from "react";
import UVScene from "./UVScene";

type UVDisplayProps = {
  latitude: number;
  longitude: number;
  profile: {
    baselineSkinTone: string | null;
    currentTanBaseline: string | null;
  };
};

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

type Status = "loading" | "success" | "error";

export default function UVDisplay({ latitude, longitude, profile }: UVDisplayProps) {
  const [status, setStatus] = useState<Status>("loading");
  const [data, setData] = useState<EnvironmentalData | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // 1. Try to load cached data first for instant render
    try {
      const cached = localStorage.getItem("uwee_env_data");
      if (cached) {
        const parsed = JSON.parse(cached);
        // Only use cache if it's for the same rough location
        if (
          Math.abs(parsed.latitude - latitude) < 0.1 &&
          Math.abs(parsed.longitude - longitude) < 0.1
        ) {
          setData(parsed);
          setStatus("success");
        }
      }
    } catch {}

    const fetchData = async () => {
      // Only show loading state if we don't have cached data
      if (status !== "success") {
        setStatus("loading");
      }
      setErrorMessage("");

      try {
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=uv_index,uv_index_clear_sky,cloud_cover,weather_code,direct_radiation,diffuse_radiation,direct_normal_irradiance&daily=sunrise,sunset&timezone=auto`;
        const weatherRes = await fetch(weatherUrl);
        if (!weatherRes.ok) throw new Error("Failed to fetch weather data.");
        const weatherData = await weatherRes.json();

        if (weatherData.current?.uv_index === undefined) {
          throw new Error("Invalid UV data for this location.");
        }

        let locationName = "Unknown Location";
        try {
          const geoUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
          const geoRes = await fetch(geoUrl);
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            const city = geoData.city || geoData.locality || "";
            const state = geoData.principalSubdivision || geoData.countryName || "";
            locationName = [city, state].filter(Boolean).join(", ") || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
          }
        } catch {
          locationName = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        }

        const freshData = {
          uvIndex: weatherData.current.uv_index,
          uvIndexClearSky: weatherData.current.uv_index_clear_sky,
          cloudCover: weatherData.current.cloud_cover,
          weatherCode: weatherData.current.weather_code,
          directRadiation: weatherData.current.direct_radiation,
          diffuseRadiation: weatherData.current.diffuse_radiation,
          dni: weatherData.current.direct_normal_irradiance,
          sunrise: weatherData.daily?.sunrise?.[0] || "",
          sunset: weatherData.daily?.sunset?.[0] || "",
          timestamp: weatherData.current.time,
          latitude: weatherData.latitude,
          longitude: weatherData.longitude,
          locationName,
        };

        setData(freshData);
        setStatus("success");
        try {
          localStorage.setItem("uwee_env_data", JSON.stringify(freshData));
        } catch {}
      } catch (error) {
        // If we have cached data, don't show the error screen, just silently fail the refresh
        if (!data) {
          setStatus("error");
          setErrorMessage(error instanceof Error ? error.message : "An unknown error occurred.");
        }
      }
    };

    fetchData();

    // Refresh UV data every 10 minutes
    const interval = setInterval(fetchData, 10 * 60 * 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latitude, longitude]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center w-full h-[100dvh] bg-gradient-to-b from-sky-300 to-sky-100">
        <div className="w-14 h-14 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin mb-4" />
        <p className="text-sky-700 font-medium text-sm">Analyzing environmental data...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex items-center justify-center w-full h-[100dvh] bg-gradient-to-b from-sky-300 to-sky-100">
        <div className="text-center p-8 bg-white rounded-3xl shadow-xl max-w-md w-full mx-4 space-y-6">
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-red-700">
            <p>{errorMessage}</p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 px-4 rounded-xl transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return <UVScene data={data} profile={profile} />;
}
