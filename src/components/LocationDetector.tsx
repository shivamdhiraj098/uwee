"use client";

import { useState, useEffect, useCallback } from "react";
import UVDisplay from "./UVDisplay";

type ProfileData = {
  baselineSkinTone: string | null;
  currentTanBaseline: string | null;
};

type LocationDetectorProps = {
  profile: ProfileData;
};

type LocationData = {
  latitude: number;
  longitude: number;
  accuracy: number;
};

type Status = "checking" | "loading" | "success" | "error" | "unsupported";

const CACHE_KEY = "uwee_location";

type CachedLocation = LocationData & { timestamp: number };

function getCachedLocation(): CachedLocation | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as CachedLocation;
    if (!cached.latitude || !cached.longitude) return null;
    return cached;
  } catch {
    return null;
  }
}

function setCachedLocation(loc: LocationData) {
  try {
    const cached: CachedLocation = { ...loc, timestamp: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
  } catch {
    // localStorage unavailable — silently ignore
  }
}

export default function LocationDetector({ profile }: LocationDetectorProps) {
  const [status, setStatus] = useState<Status>("checking");
  const [location, setLocation] = useState<LocationData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleSuccess = useCallback((position: GeolocationPosition) => {
    const loc: LocationData = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
    };
    setLocation(loc);
    setCachedLocation(loc);
    setStatus("success");
  }, []);

  const handleError = useCallback((error: GeolocationPositionError) => {
    setStatus("error");
    switch (error.code) {
      case error.PERMISSION_DENIED:
        setErrorMessage(
          "Location permission was denied. We need it to show your local UV Index."
        );
        break;
      case error.POSITION_UNAVAILABLE:
        setErrorMessage(
          "Location information is unavailable right now. Please try again later."
        );
        break;
      case error.TIMEOUT:
        setErrorMessage(
          "The request to get your location timed out. Please try again."
        );
        break;
      default:
        setErrorMessage(
          "An unknown error occurred while trying to get your location."
        );
        break;
    }
  }, []);

  const requestLocation = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("unsupported");
      setErrorMessage("Your browser does not support geolocation.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 300000, // Accept cached position up to 5 min old
    });
  }, [handleSuccess, handleError]);

  // On mount: check for cached location, then try to get fresh position
  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setStatus("unsupported");
      setErrorMessage("Your browser does not support geolocation.");
      return;
    }

    const cached = getCachedLocation();

    // SWR Pattern: If we have ANY cached location, show it instantly while we verify in the background
    if (cached) {
      setLocation(cached);
      setStatus("success");
    }

    // Always try to fetch fresh location in the background if we have permissions
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        if (result.state === 'granted') {
          navigator.geolocation.getCurrentPosition(handleSuccess, (err) => {
            if (!cached) handleError(err); // Only show error if we have no fallback
          }, {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 300000,
          });
        } else if (result.state === 'prompt') {
          if (!cached) setStatus("idle" as Status);
        } else {
          if (!cached) {
            setStatus("error");
            setErrorMessage("Location permission was denied. We need it to show your local UV Index.");
          }
        }
      }).catch(() => {
        if (!cached) setStatus("idle" as Status);
      });
    } else {
      if (!cached) setStatus("idle" as Status);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (status === "checking") {
    return (
      <div className="flex flex-col items-center justify-center p-12 w-full h-[100dvh]">
        <div className="w-10 h-10 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (status === "success" && location) {
    return (
      <>
        <UVDisplay latitude={location.latitude} longitude={location.longitude} profile={profile} />
        <button
          onClick={requestLocation}
          className="absolute bottom-2 right-2 text-xs text-white/50 hover:text-white z-50 font-medium"
        >
          Refresh Location
        </button>
      </>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-md max-w-md w-full mx-auto space-y-4">
      {(status === "loading") && (
        <div className="text-center py-4">
          <p className="text-sky-600 font-medium animate-pulse">Detecting your location...</p>
        </div>
      )}

      {(status !== "loading" && status !== "error" && status !== "unsupported") && (
        <div className="text-center space-y-4">
          <p className="text-gray-600">
            We need your location to show the current UV Index for your area.
          </p>
          <button
            onClick={requestLocation}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Allow Location
          </button>
        </div>
      )}

      {(status === "error" || status === "unsupported") && (
        <div className="text-center space-y-4">
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <p className="text-red-700 text-sm">{errorMessage}</p>
          </div>
          <button
            onClick={requestLocation}
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
