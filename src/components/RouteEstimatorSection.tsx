import { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Droplets,
  ExternalLink,
  FileText,
  MapPin,
  Mountain,
  Route,
} from 'lucide-react';
import {
  addMinutesToTimeString,
  formatMinutesToDuration,
  TNGGP_MAP_PDF_PATH,
  TRAIL_ROUTES,
} from '../data/trailRoutes';
import { TrailRouteId, TrekkingPlan } from '../types/budget';

interface RouteEstimatorSectionProps {
  trekking: TrekkingPlan;
  onChangeTrekking: (next: TrekkingPlan) => void;
}

const PACE_OPTIONS = [
  { value: 0.8, label: 'Cepat (0.8×)' },
  { value: 1.0, label: 'Standar Peta (1.0×)' },
  { value: 1.3, label: 'Santai (1.3×)' },
];

export function RouteEstimatorSection({
  trekking,
  onChangeTrekking,
}: RouteEstimatorSectionProps) {
  const [showMapPdf, setShowMapPdf] = useState(false);

  const activeRoute =
    TRAIL_ROUTES.find((r) => r.id === trekking.routeId) || TRAIL_ROUTES[0];

  const startIdxRaw = activeRoute.checkpoints.findIndex(
    (c) => c.id === trekking.startCheckpointId,
  );
  const startIdx = startIdxRaw >= 0 ? startIdxRaw : 0;

  const endIdxRaw = activeRoute.checkpoints.findIndex(
    (c) => c.id === trekking.endCheckpointId,
  );
  const endIdx =
    endIdxRaw >= startIdx ? endIdxRaw : activeRoute.checkpoints.length - 1;

  const selectedSegment = activeRoute.checkpoints.slice(startIdx, endIdx + 1);

  const pace = trekking.paceMultiplier || 1;
  let cumulativeMinutes = 0;

  const timelineRows = selectedSegment.map((cp, idx) => {
    const segMin = idx === 0 ? 0 : Math.round(cp.minutesFromPrev * pace);
    cumulativeMinutes += segMin;
    return {
      ...cp,
      segmentMinutes: segMin,
      cumulativeMinutes,
      arrivalTime: addMinutesToTimeString(trekking.startTime, cumulativeMinutes),
    };
  });

  const totalAscentMinutes = cumulativeMinutes;
  const estimatedDescentMinutes = Math.round(totalAscentMinutes * 0.65);
  const totalDistanceKm =
    selectedSegment.length > 1
      ? selectedSegment[selectedSegment.length - 1].distanceKm -
        selectedSegment[0].distanceKm
      : 0;
  const totalElevationGain =
    selectedSegment.length > 1
      ? Math.max(
          0,
          selectedSegment[selectedSegment.length - 1].elevationMeters -
            selectedSegment[0].elevationMeters,
        )
      : 0;

  const handleRouteChange = (nextRouteId: TrailRouteId) => {
    const nextRoute =
      TRAIL_ROUTES.find((r) => r.id === nextRouteId) || TRAIL_ROUTES[0];
    onChangeTrekking({
      ...trekking,
      routeId: nextRouteId,
      startCheckpointId: nextRoute.checkpoints[0].id,
      endCheckpointId:
        nextRoute.checkpoints[nextRoute.checkpoints.length - 1].id,
    });
  };

  return (
    <section
      id="route-estimator"
      className="scroll-mt-20 border-b border-[#292E2A]/10 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#285A43]">
              02 · Rute & Waktu Tempuh
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#292E2A] sm:text-3xl">
              Estimasi Waktu Pos ke Pos
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#858980] sm:text-base">
              Perhitungan jarak, ketinggian, dan durasi pendakian berdasarkan Peta Pendakian Resmi Taman Nasional Gunung Gede Pangrango.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowMapPdf((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#292E2A]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#292E2A] transition-colors hover:bg-[#E5E1D6]/60 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43]"
            >
              <FileText className="h-3.5 w-3.5 text-[#285A43]" />
              <span>{showMapPdf ? 'Tutup Peta PDF' : 'Lihat Peta Resmi TNGGP'}</span>
            </button>

            <a
              href={TNGGP_MAP_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#285A43]/25 bg-[#DDE7D9]/55 px-3.5 py-2 text-xs font-semibold text-[#1D4232] transition-colors hover:bg-[#DDE7D9] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43]"
            >
              <span>Buka PDF</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Optional Embedded Official TNGGP PDF Map */}
        {showMapPdf && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-[#292E2A]/15 bg-white">
            <div className="flex items-center justify-between border-b border-[#292E2A]/10 px-4 py-3 text-xs text-[#292E2A]">
              <span className="font-semibold">
                Peta Pendakian Resmi Taman Nasional Gunung Gede Pangrango (JICA)
              </span>
              <span className="text-[#858980]">Skala 1:25.000</span>
            </div>
            <iframe
              src={TNGGP_MAP_PDF_PATH}
              title="Peta Pendakian Resmi TNGGP"
              className="h-[480px] w-full bg-[#F5F3EC]"
            />
          </div>
        )}

        {/* Route & Pace Controls */}
        <div className="mt-8 rounded-2xl border border-[#292E2A]/10 bg-white p-5 sm:p-8">
          <div className="flex flex-col gap-5 border-b border-[#292E2A]/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Official Trail Route Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F5F3EC] p-1">
              {TRAIL_ROUTES.map((route) => {
                const isSelected = route.id === activeRoute.id;
                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => handleRouteChange(route.id)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43] ${
                      isSelected
                        ? 'bg-[#285A43] text-white'
                        : 'text-[#292E2A]/80 hover:bg-white/70 hover:text-[#1D4232]'
                    }`}
                  >
                    {route.name}
                  </button>
                );
              })}
            </div>

            {/* Pace Multiplier Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#858980]">
                Ritme Jalan:
              </span>
              <div className="flex items-center gap-1 rounded-xl bg-[#F5F3EC] p-1">
                {PACE_OPTIONS.map((opt) => {
                  const isSelected = Math.abs(pace - opt.value) < 0.05;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        onChangeTrekking({
                          ...trekking,
                          paceMultiplier: opt.value,
                        })
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43] ${
                        isSelected
                          ? 'bg-white text-[#1D4232] shadow-sm'
                          : 'text-[#858980] hover:text-[#292E2A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Start / End Pos & Start Time */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="route-start-pos"
                className="block text-xs font-semibold text-[#292E2A]"
              >
                Pos Awal
              </label>
              <select
                id="route-start-pos"
                value={activeRoute.checkpoints[startIdx].id}
                onChange={(e) => {
                  const nextStartId = e.target.value;
                  const nextStartIdx = activeRoute.checkpoints.findIndex(
                    (c) => c.id === nextStartId,
                  );
                  const nextEndId =
                    nextStartIdx > endIdx
                      ? activeRoute.checkpoints[
                          Math.min(
                            nextStartIdx + 1,
                            activeRoute.checkpoints.length - 1,
                          )
                        ].id
                      : activeRoute.checkpoints[endIdx].id;
                  onChangeTrekking({
                    ...trekking,
                    startCheckpointId: nextStartId,
                    endCheckpointId: nextEndId,
                  });
                }}
                className="mt-1.5 w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 px-3.5 py-2.5 text-sm font-medium text-[#292E2A] focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
              >
                {activeRoute.checkpoints.slice(0, -1).map((cp) => (
                  <option key={cp.id} value={cp.id}>
                    {cp.name} ({cp.elevationMeters} mdpl)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="route-end-pos"
                className="block text-xs font-semibold text-[#292E2A]"
              >
                Target Tujuan
              </label>
              <select
                id="route-end-pos"
                value={activeRoute.checkpoints[endIdx].id}
                onChange={(e) =>
                  onChangeTrekking({
                    ...trekking,
                    endCheckpointId: e.target.value,
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 px-3.5 py-2.5 text-sm font-medium text-[#292E2A] focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
              >
                {activeRoute.checkpoints.slice(startIdx + 1).map((cp) => (
                  <option key={cp.id} value={cp.id}>
                    {cp.name} ({cp.elevationMeters} mdpl)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="route-start-time"
                className="block text-xs font-semibold text-[#292E2A]"
              >
                Jam Mulai Mendaki (WIB)
              </label>
              <input
                id="route-start-time"
                type="time"
                value={trekking.startTime}
                onChange={(e) =>
                  onChangeTrekking({
                    ...trekking,
                    startTime: e.target.value || '07:00',
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 px-3.5 py-2.5 text-sm font-semibold text-[#292E2A] tabular-nums focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
              />
            </div>
          </div>

          {/* Summary KPI Strip */}
          <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-[#285A43]/15 bg-[#DDE7D9]/40 p-4 sm:grid-cols-4 sm:p-5">
            <div>
              <span className="flex items-center gap-1.5 text-xs text-[#285A43] font-medium">
                <Clock className="h-3.5 w-3.5" />
                <span>Estimasi Naik</span>
              </span>
              <p className="mt-1 font-display text-xl font-bold text-[#1D4232] tabular-nums">
                {formatMinutesToDuration(totalAscentMinutes)}
              </p>
            </div>

            <div>
              <span className="flex items-center gap-1.5 text-xs text-[#285A43] font-medium">
                <Clock className="h-3.5 w-3.5" />
                <span>Estimasi Turun</span>
              </span>
              <p className="mt-1 font-display text-xl font-bold text-[#1D4232] tabular-nums">
                {formatMinutesToDuration(estimatedDescentMinutes)}
              </p>
            </div>

            <div>
              <span className="flex items-center gap-1.5 text-xs text-[#285A43] font-medium">
                <Route className="h-3.5 w-3.5" />
                <span>Jarak Tempuh</span>
              </span>
              <p className="mt-1 font-display text-xl font-bold text-[#1D4232] tabular-nums">
                {totalDistanceKm.toFixed(1)} km
              </p>
            </div>

            <div>
              <span className="flex items-center gap-1.5 text-xs text-[#285A43] font-medium">
                <Mountain className="h-3.5 w-3.5" />
                <span>Elevation Gain</span>
              </span>
              <p className="mt-1 font-display text-xl font-bold text-[#1D4232] tabular-nums">
                +{totalElevationGain.toLocaleString('id-ID')} m
              </p>
            </div>
          </div>

          {/* Pos-to-Pos Timeline */}
          <div className="mt-6 divide-y divide-[#292E2A]/10">
            {timelineRows.map((row, idx) => {
              const isEndpoint = idx === 0 || idx === timelineRows.length - 1;
              return (
                <div
                  key={row.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                        isEndpoint
                          ? 'bg-[#285A43] text-white'
                          : 'bg-[#F5F3EC] text-[#292E2A]'
                      }`}
                    >
                      {idx + 1}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <h3 className="font-display text-sm font-bold text-[#292E2A] sm:text-base">
                          {row.name}
                        </h3>
                        <span className="text-xs font-semibold text-[#285A43] tabular-nums">
                          {row.elevationMeters.toLocaleString('id-ID')} mdpl
                        </span>
                        <span className="text-xs text-[#858980] tabular-nums">
                          · {row.distanceKm.toFixed(1)} km
                        </span>
                      </div>

                      {row.note && (
                        <p className="mt-0.5 text-xs text-[#858980]">
                          {row.note}
                        </p>
                      )}

                      {(row.hasWaterSource || row.isSteep) && (
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
                          {row.hasWaterSource && (
                            <span className="inline-flex items-center gap-1 font-medium text-[#285A43]">
                              <Droplets className="h-3.5 w-3.5" />
                              <span>Sumber Air</span>
                            </span>
                          )}
                          {row.isSteep && (
                            <span className="inline-flex items-center gap-1 font-medium text-amber-800">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>Tanjakan Terjal</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-6 pl-10 sm:pl-0 sm:text-right shrink-0">
                    <div>
                      <span className="block text-[11px] text-[#858980]">
                        {idx === 0 ? 'Mulai' : 'Dari pos sebelumnya'}
                      </span>
                      <span className="text-sm font-semibold text-[#292E2A] tabular-nums">
                        {idx === 0
                          ? 'Titik Awal'
                          : `+${formatMinutesToDuration(row.segmentMinutes)}`}
                      </span>
                    </div>

                    <div className="min-w-[4.75rem]">
                      <span className="block text-[11px] text-[#858980]">
                        Est. Tiba
                      </span>
                      <span className="inline-flex items-center gap-1 font-display text-sm font-bold text-[#1D4232] tabular-nums">
                        <MapPin className="h-3.5 w-3.5 text-[#285A43]" />
                        <span>{row.arrivalTime}</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
