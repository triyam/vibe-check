"use client";

import dynamic from "next/dynamic";
import {
  BadgeAlert,
  ClipboardCheck,
  Crosshair,
  Flame,
  Gauge,
  Loader2,
  MapPin,
  MessageSquare,
  Navigation,
  Radar,
  ReceiptText,
  RefreshCw,
  Search,
  Share2,
  Shuffle,
  Sparkles,
  Store,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import {
  generateVibe,
  type PlaceLocation,
  type VibeMode,
  type VibeResult,
} from "@/lib/vibe";

const VibeMap = dynamic(
  () => import("@/components/vibe-map").then((module) => module.VibeMap),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full min-h-[420px] place-items-center bg-[#d9e5dc] text-sm font-black uppercase text-[#56594e]">
        Calibrating municipal suspicion
      </div>
    ),
  },
);

const defaultLocation: PlaceLocation = {
  address: "Hayes Valley, San Francisco, CA",
  lat: 37.7766,
  lng: -122.4241,
  source: "sample",
};

const samplePlaces: PlaceLocation[] = [
  {
    address: "Williamsburg, Brooklyn, NY",
    lat: 40.7081,
    lng: -73.9571,
    source: "sample",
  },
  {
    address: "Berkeley, CA",
    lat: 37.8715,
    lng: -122.273,
    source: "sample",
  },
  {
    address: "South Congress, Austin, TX",
    lat: 30.2502,
    lng: -97.749,
    source: "sample",
  },
  {
    address: "Old Town, Alexandria, VA",
    lat: 38.8048,
    lng: -77.0469,
    source: "sample",
  },
  {
    address: "LAX Airport, Los Angeles, CA",
    lat: 33.9425,
    lng: -118.4081,
    source: "sample",
  },
];

const modeOptions: Array<{
  label: string;
  mode: VibeMode;
  note: string;
}> = [
  { label: "Mild", mode: "mild", note: "parent-safe" },
  { label: "Spicy", mode: "spicy", note: "group chat" },
  { label: "Unhinged", mode: "unhinged", note: "legally noisy" },
];

type LoadingState = "idle" | "geocoding" | "analyzing";

export function PlaceVibeApp() {
  const [selection, setSelection] = useState<PlaceLocation>(defaultLocation);
  const [query, setQuery] = useState(defaultLocation.address);
  const [mode, setMode] = useState<VibeMode>("spicy");
  const [reroll, setReroll] = useState(0);
  const [result, setResult] = useState<VibeResult>(() =>
    generateVibe({ ...defaultLocation, mode: "spicy" }),
  );
  const [loadingState, setLoadingState] = useState<LoadingState>("idle");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const isBusy = loadingState !== "idle";
  const statusText = useMemo(() => {
    if (loadingState === "geocoding") {
      return "Interrogating the map";
    }

    if (loadingState === "analyzing") {
      return "Issuing citation";
    }

    return "Judgment loaded";
  }, [loadingState]);

  const sourceLabel = useMemo(() => {
    if (selection.source === "fallback") {
      return "unverified coordinates";
    }

    if (selection.source === "pin") {
      return "dropped pin";
    }

    if (selection.source === "search") {
      return "address lookup";
    }

    return "sample case";
  }, [selection.source]);

  async function analyzeLocation(
    target: PlaceLocation,
    nextMode = mode,
    nextReroll = reroll,
  ) {
    setLoadingState("analyzing");
    setError("");
    setCopied(false);

    try {
      const vibe = await requestJson<VibeResult>("/api/vibe", {
        body: JSON.stringify({
          ...target,
          mode: nextMode,
          reroll: nextReroll,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      setResult(vibe);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The vibe scanner blinked first.",
      );
    } finally {
      setLoadingState("idle");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      await analyzeLocation(selection, mode, reroll + 1);
      return;
    }

    setLoadingState("geocoding");
    setError("");
    setCopied(false);

    try {
      const found = await requestJson<PlaceLocation>(
        `/api/geocode?q=${encodeURIComponent(cleanQuery)}`,
      );
      const nextReroll = 0;

      setSelection(found);
      setQuery(found.address);
      setReroll(nextReroll);
      await analyzeLocation(found, mode, nextReroll);
    } catch (requestError) {
      setLoadingState("idle");
      setError(
        requestError instanceof Error
          ? requestError.message
          : "That address slipped out the side door.",
      );
    }
  }

  async function handleMapPick(coords: { lat: number; lng: number }) {
    const fallback: PlaceLocation = {
      address: `Dropped pin near ${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}`,
      lat: coords.lat,
      lng: coords.lng,
      source: "pin",
    };

    setSelection(fallback);
    setQuery(fallback.address);
    setLoadingState("geocoding");
    setError("");
    setCopied(false);

    try {
      const pinned = await requestJson<PlaceLocation>(
        `/api/geocode?lat=${coords.lat}&lng=${coords.lng}`,
      );
      const nextReroll = 0;

      setSelection(pinned);
      setQuery(pinned.address);
      setReroll(nextReroll);
      await analyzeLocation(pinned, mode, nextReroll);
    } catch {
      await analyzeLocation(fallback, mode, 0);
    }
  }

  async function handleSample(place: PlaceLocation) {
    const nextReroll = 0;

    setSelection(place);
    setQuery(place.address);
    setReroll(nextReroll);
    await analyzeLocation(place, mode, nextReroll);
  }

  async function handleModeChange(nextMode: VibeMode) {
    if (nextMode === mode || isBusy) {
      return;
    }

    setMode(nextMode);
    setReroll(0);
    await analyzeLocation(selection, nextMode, 0);
  }

  async function rerunJudgment() {
    const nextReroll = reroll + 1;

    setReroll(nextReroll);
    await analyzeLocation(selection, mode, nextReroll);
  }

  async function randomCase() {
    const nextIndex =
      (samplePlaces.findIndex((place) => place.address === selection.address) +
        reroll +
        2) %
      samplePlaces.length;

    await handleSample(samplePlaces[nextIndex]);
  }

  async function copyVerdict() {
    const text = `${result.sentence} Case ${result.caseNumber}. Vibe Check says: ${result.verdict}.`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Clipboard refused the evidence. Very suspicious.");
    }
  }

  return (
    <main className="min-h-screen p-3 text-[#191a16] sm:p-4 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1560px] gap-3 lg:min-h-[calc(100vh-48px)] lg:grid-cols-[minmax(0,1.22fr)_minmax(410px,0.78fr)]">
        <section
          className="relative min-h-[480px] overflow-hidden rounded-lg border-2 border-[#191a16] bg-[#d9e5dc] shadow-[0_18px_60px_rgba(25,26,22,0.16)] lg:min-h-full"
          data-testid="map-panel"
        >
          <VibeMap location={selection} onPick={handleMapPick} />

          <div className="absolute left-3 top-3 z-[500] flex max-w-[calc(100%-24px)] flex-wrap items-center gap-2">
            <div className="rounded-lg border-2 border-[#191a16] bg-[#fffdf8]/95 px-3 py-2 shadow-[0_12px_30px_rgba(25,26,22,0.14)] backdrop-blur">
              <div className="flex items-center gap-2 text-sm font-black uppercase">
                <BadgeAlert className="h-4 w-4 text-[#ff685c]" />
                Dept. of Vibes
              </div>
              <div className="text-xs font-black text-[#56594e]">
                case {result.caseNumber}
              </div>
            </div>
            <div className="rounded-lg border-2 border-[#191a16] bg-[#d8ff5d]/95 px-3 py-2 text-xs font-black uppercase shadow-[0_12px_30px_rgba(25,26,22,0.14)]">
              {selection.lat.toFixed(3)}, {selection.lng.toFixed(3)}
            </div>
          </div>

          <div className="absolute right-3 top-3 z-[500] hidden w-[230px] rounded-lg border-2 border-[#191a16] bg-[#45d7d1]/95 p-3 shadow-[0_12px_30px_rgba(25,26,22,0.14)] backdrop-blur md:block">
            <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase">
              <Radar className="h-4 w-4" />
              suspicion radar
            </div>
            <div className="grid gap-2 text-xs font-black">
              <RadarRow label="brunch density" value={result.roastLevel * 18} />
              <RadarRow label="rent audacity" value={result.confidence - 18} />
              <RadarRow label="tote pressure" value={result.confidence - 7} />
            </div>
          </div>

          <div className="absolute bottom-3 left-3 right-3 z-[500] rounded-lg border-2 border-[#191a16] bg-[#fffdf8]/95 p-3 shadow-[0_12px_30px_rgba(25,26,22,0.14)] backdrop-blur md:left-auto md:w-[390px]">
            <div className="flex items-start gap-2">
              <Navigation className="mt-0.5 h-4 w-4 shrink-0 text-[#02857f]" />
              <div>
                <p className="line-clamp-2 text-sm font-black leading-5">
                  {selection.address}
                </p>
                <p className="mt-1 text-xs font-black uppercase text-[#56594e]">
                  {sourceLabel}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex min-h-full flex-col gap-3">
          <form
            className="rounded-lg border-2 border-[#191a16] bg-[#fffdf8] p-3 shadow-[0_18px_60px_rgba(25,26,22,0.12)]"
            onSubmit={handleSubmit}
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <label className="block text-xs font-black uppercase text-[#56594e]">
                Accuse a place
              </label>
              <div className="rounded-md border border-[#191a16] bg-[#fef2df] px-2 py-1 text-[11px] font-black uppercase">
                {statusText}
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#56594e]" />
                <input
                  className="h-12 w-full rounded-lg border-2 border-[#b8c0ad] bg-white px-10 text-sm font-black outline-none transition focus:border-[#191a16] focus:ring-4 focus:ring-[#d8ff5d]"
                  data-testid="address-input"
                  disabled={isBusy}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Address, town, campus, suspicious plaza"
                  value={query}
                />
              </div>
              <button
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border-2 border-[#191a16] bg-[#191a16] px-4 text-sm font-black text-white transition hover:bg-[#2e3029] disabled:cursor-not-allowed disabled:opacity-60"
                data-testid="submit-button"
                disabled={isBusy}
                type="submit"
              >
                {isBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 text-[#d8ff5d]" />
                )}
                Roast it
              </button>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
              <div className="flex flex-wrap gap-2">
                {samplePlaces.slice(0, 4).map((place) => (
                  <button
                    className="rounded-lg border-2 border-[#b8c0ad] bg-white px-3 py-2 text-xs font-black text-[#191a16] transition hover:border-[#191a16] hover:bg-[#d8ff5d] disabled:opacity-60"
                    disabled={isBusy}
                    key={place.address}
                    onClick={() => void handleSample(place)}
                    type="button"
                  >
                    {place.address.split(",")[0]}
                  </button>
                ))}
              </div>
              <button
                className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-[#191a16] bg-[#45d7d1] px-3 py-2 text-xs font-black transition hover:bg-[#d8ff5d] disabled:opacity-60"
                disabled={isBusy}
                onClick={() => void randomCase()}
                type="button"
              >
                <Shuffle className="h-4 w-4" />
                Chaos case
              </button>
            </div>
          </form>

          <section className="rounded-lg border-2 border-[#191a16] bg-[#fffdf8] p-3 shadow-[0_18px_60px_rgba(25,26,22,0.12)]">
            <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase text-[#56594e]">
              <Gauge className="h-4 w-4" />
              Roast setting
            </div>
            <div className="grid grid-cols-3 gap-2" role="group">
              {modeOptions.map((option) => {
                const isActive = option.mode === mode;

                return (
                  <button
                    aria-pressed={isActive}
                    className={`rounded-lg border-2 px-2 py-2 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      isActive
                        ? "border-[#191a16] bg-[#ff685c] text-white shadow-[inset_0_-4px_0_rgba(25,26,22,0.22)]"
                        : "border-[#b8c0ad] bg-white hover:border-[#191a16] hover:bg-[#fef2df]"
                    }`}
                    disabled={isBusy}
                    key={option.mode}
                    onClick={() => void handleModeChange(option.mode)}
                    type="button"
                  >
                    <span className="block text-sm font-black">{option.label}</span>
                    <span className="block text-[11px] font-black uppercase opacity-75">
                      {option.note}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            aria-busy={isBusy}
            className="flex flex-1 flex-col rounded-lg border-2 border-[#191a16] bg-[#fffdf8] shadow-[0_18px_60px_rgba(25,26,22,0.12)]"
          >
            <div className="border-b-2 border-[#191a16] bg-[#fef2df] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase text-[#56594e]">
                    Municipal citation
                  </p>
                  <h1 className="mt-1 max-w-[620px] text-2xl font-black leading-8 sm:text-3xl sm:leading-10">
                    {result.verdict}
                  </h1>
                </div>
                <button
                  aria-label="Copy verdict"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border-2 border-[#191a16] bg-[#45d7d1] transition hover:bg-[#d8ff5d] disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={isBusy}
                  onClick={() => void copyVerdict()}
                  title="Copy verdict"
                  type="button"
                >
                  {copied ? (
                    <ClipboardCheck className="h-5 w-5" />
                  ) : (
                    <Share2 className="h-5 w-5" />
                  )}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.badges.map((badge) => (
                  <span
                    className="rounded-md border border-[#191a16] bg-white px-2 py-1 text-[11px] font-black uppercase"
                    key={badge}
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-4 p-4">
              <div className="rounded-lg border-2 border-[#191a16] bg-[#d8ff5d] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black uppercase text-[#56594e]">
                    <Flame className="h-4 w-4 text-[#ff685c]" />
                    One-sentence read
                  </div>
                  <div className="rounded-md border border-[#191a16] bg-white px-2 py-1 text-xs font-black">
                    {result.caseNumber}
                  </div>
                </div>
                <p
                  className="text-balance text-2xl font-black leading-9 sm:text-3xl sm:leading-10"
                  data-testid="vibe-sentence"
                >
                  {result.sentence}
                </p>
                <p className="mt-3 text-sm font-black text-[#56594e]">
                  Charge: {result.municipalCharge}.
                </p>
                {copied ? (
                  <p className="mt-3 text-sm font-black text-[#02857f]">
                    Copied. The neighborhood association has been notified.
                  </p>
                ) : null}
                {error ? (
                  <p className="mt-3 text-sm font-black text-[#b12f27]">{error}</p>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Metric label="Roast" value={`${result.roastLevel}/5`} tone="coral" />
                <Metric
                  label="Confidence"
                  value={`${result.confidence}%`}
                  tone="cyan"
                />
                <Metric label="Appeal odds" value={`${100 - result.confidence}%`} tone="lime" />
              </div>

              <div className="grid gap-3 xl:grid-cols-[0.9fr_1.1fr]">
                <div className="rounded-lg border-2 border-[#d8ddcf] bg-white">
                  <div className="flex items-center gap-2 border-b border-[#d8ddcf] p-3 text-xs font-black uppercase text-[#56594e]">
                    <ReceiptText className="h-4 w-4" />
                    Receipts
                  </div>
                  {result.receipts.map((receipt) => (
                    <div className="border-b border-[#d8ddcf] p-3 last:border-b-0" key={receipt.title}>
                      <div className="text-xs font-black uppercase text-[#56594e]">
                        {receipt.title}
                      </div>
                      <p className="mt-1 text-sm font-semibold leading-6">
                        {receipt.text}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border-2 border-[#d8ddcf] bg-white">
                  <div className="flex items-center gap-2 border-b border-[#d8ddcf] p-3 text-xs font-black uppercase text-[#56594e]">
                    <Crosshair className="h-4 w-4" />
                    Evidence board
                  </div>
                  {result.signals.map((signal) => (
                    <div
                      className="grid gap-2 border-b border-[#d8ddcf] p-3 last:border-b-0 sm:grid-cols-[128px_1fr]"
                      key={signal.label}
                    >
                      <div className="flex items-center gap-2 text-xs font-black uppercase text-[#56594e]">
                        {signal.tone === "street" ? <MapPin className="h-4 w-4" /> : null}
                        {signal.tone === "business" ? <Store className="h-4 w-4" /> : null}
                        {signal.tone === "review" ? (
                          <MessageSquare className="h-4 w-4" />
                        ) : null}
                        {signal.tone === "omen" ? (
                          <BadgeAlert className="h-4 w-4" />
                        ) : null}
                        {signal.label}
                      </div>
                      <p className="text-sm font-semibold leading-6">{signal.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-auto grid gap-2 sm:grid-cols-2">
                <button
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border-2 border-[#191a16] bg-white px-4 text-sm font-black transition hover:bg-[#fef2df] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isBusy}
                  onClick={() => void rerunJudgment()}
                  type="button"
                >
                  <RefreshCw className="h-4 w-4" />
                  New wording
                </button>
                <button
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border-2 border-[#191a16] bg-[#ff685c] px-4 text-sm font-black text-white transition hover:bg-[#191a16] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isBusy}
                  onClick={() => void copyVerdict()}
                  type="button"
                >
                  <Share2 className="h-4 w-4" />
                  Send to group chat
                </button>
              </div>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}

function Metric({
  label,
  tone,
  value,
}: {
  label: string;
  tone: "coral" | "cyan" | "lime";
  value: string;
}) {
  const color = {
    coral: "bg-[#ff685c]",
    cyan: "bg-[#45d7d1]",
    lime: "bg-[#d8ff5d]",
  }[tone];

  return (
    <div className="rounded-lg border-2 border-[#d8ddcf] bg-white p-3">
      <div className="text-xs font-black uppercase text-[#56594e]">{label}</div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <span className="text-2xl font-black">{value}</span>
        <span className={`h-4 w-12 rounded-md border-2 border-[#191a16] ${color}`} />
      </div>
    </div>
  );
}

function RadarRow({ label, value }: { label: string; value: number }) {
  const width = `${Math.min(96, Math.max(16, value))}%`;

  return (
    <div>
      <div className="mb-1 flex justify-between gap-2">
        <span>{label}</span>
        <span>{Math.round(Number.parseFloat(width))}%</span>
      </div>
      <div className="h-2 rounded-full border border-[#191a16] bg-white">
        <div className="h-full rounded-full bg-[#ff685c]" style={{ width }} />
      </div>
    </div>
  );
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const payload = (await response.json()) as T & { error?: string };

  if (!response.ok) {
    throw new Error(payload.error ?? "The request failed.");
  }

  return payload;
}
