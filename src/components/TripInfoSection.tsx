import { Calendar, MapPin, Minus, Plus, RotateCcw, Users } from 'lucide-react';
import { TripDurationInfo, TripInfo } from '../types/budget';
import { sanitizeNonNegativeInt } from '../utils/calculations';

interface TripInfoSectionProps {
  trip: TripInfo;
  duration: TripDurationInfo;
  onChangeTrip: (next: TripInfo) => void;
  onLoadSample: () => void;
  onSyncEquipmentDurations: (days: number) => void;
  hasSelectedEquipment: boolean;
}

export function TripInfoSection({
  trip,
  duration,
  onChangeTrip,
  onLoadSample,
  onSyncEquipmentDurations,
  hasSelectedEquipment,
}: TripInfoSectionProps) {
  const handleParticipantStep = (delta: number) => {
    const nextCount = Math.max(1, (trip.participants || 0) + delta);
    onChangeTrip({ ...trip, participants: nextCount });
  };

  const handleParticipantInput = (value: string) => {
    const parsed = sanitizeNonNegativeInt(value);
    onChangeTrip({ ...trip, participants: parsed });
  };

  return (
    <section
      id="trip-info"
      className="scroll-mt-20 border-b border-[#292E2A]/10 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#285A43]">
              01 · Informasi Perjalanan
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#292E2A] sm:text-3xl">
              Rencanakan Perjalananmu
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#858980] sm:text-base">
              Mulai dari detail dasar petualangan mendakimu. Durasi sewa alat akan menyesuaikan tanggal perjalanan secara otomatis.
            </p>
          </div>

          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-[#292E2A]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#292E2A] transition-colors hover:bg-[#E5E1D6]/60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#285A43]" />
            <span>Muat Contoh Trip</span>
          </button>
        </div>

        <div className="mt-8 rounded-2xl border border-[#292E2A]/10 bg-white p-5 sm:p-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
            {/* Mountain / Destination Name */}
            <div className="lg:col-span-5">
              <label
                htmlFor="destination-input"
                className="flex items-center gap-2 text-sm font-semibold text-[#292E2A]"
              >
                <MapPin className="h-4 w-4 text-[#285A43]" />
                <span>Nama Gunung / Destinasi</span>
              </label>
              <input
                id="destination-input"
                type="text"
                value={trip.destination}
                onChange={(e) =>
                  onChangeTrip({ ...trip, destination: e.target.value })
                }
                placeholder="Contoh: Gunung Gede Pangrango via Jalur Putri"
                className="mt-2 w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 px-4 py-3 text-sm text-[#292E2A] placeholder:text-[#858980] transition-colors focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
              />
            </div>

            {/* Departure Date */}
            <div className="lg:col-span-2">
              <label
                htmlFor="departure-date"
                className="flex items-center gap-2 text-sm font-semibold text-[#292E2A]"
              >
                <Calendar className="h-4 w-4 text-[#285A43]" />
                <span>Berangkat</span>
              </label>
              <input
                id="departure-date"
                type="date"
                value={trip.departureDate}
                onChange={(e) => {
                  const nextDep = e.target.value;
                  const nextRet =
                    trip.returnDate && nextDep && trip.returnDate < nextDep
                      ? nextDep
                      : trip.returnDate;
                  onChangeTrip({
                    ...trip,
                    departureDate: nextDep,
                    returnDate: nextRet,
                  });
                }}
                className="mt-2 w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 px-3.5 py-3 text-sm text-[#292E2A] tabular-nums transition-colors focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
              />
            </div>

            {/* Return Date */}
            <div className="lg:col-span-2">
              <label
                htmlFor="return-date"
                className="flex items-center gap-2 text-sm font-semibold text-[#292E2A]"
              >
                <Calendar className="h-4 w-4 text-[#285A43]" />
                <span>Pulang</span>
              </label>
              <input
                id="return-date"
                type="date"
                min={trip.departureDate || undefined}
                value={trip.returnDate}
                onChange={(e) =>
                  onChangeTrip({ ...trip, returnDate: e.target.value })
                }
                aria-invalid={Boolean(duration.error)}
                className={`mt-2 w-full rounded-xl border px-3.5 py-3 text-sm text-[#292E2A] tabular-nums transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                  duration.error
                    ? 'border-red-600 bg-red-50/40 focus:border-red-600 focus:ring-red-600/20'
                    : 'border-[#292E2A]/15 bg-[#F5F3EC]/50 focus:border-[#285A43] focus:ring-[#285A43]/20'
                }`}
              />
            </div>

            {/* Number of Participants */}
            <div className="lg:col-span-3">
              <label
                htmlFor="participants-input"
                className="flex items-center gap-2 text-sm font-semibold text-[#292E2A]"
              >
                <Users className="h-4 w-4 text-[#285A43]" />
                <span>Jumlah Peserta</span>
              </label>
              <div className="mt-2 flex items-center rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 p-1">
                <button
                  type="button"
                  onClick={() => handleParticipantStep(-1)}
                  disabled={trip.participants <= 1}
                  aria-label="Kurangi jumlah peserta"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-[#292E2A] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="participants-input"
                  type="text"
                  inputMode="numeric"
                  value={trip.participants === 0 ? '' : String(trip.participants)}
                  placeholder="0"
                  onChange={(e) => handleParticipantInput(e.target.value)}
                  className="w-full bg-transparent text-center text-sm font-semibold text-[#292E2A] tabular-nums focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleParticipantStep(1)}
                  aria-label="Tambah jumlah peserta"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-[#292E2A] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {trip.participants < 1 && (
                <p className="mt-1.5 text-xs text-amber-700">
                  Masukkan minimal 1 peserta untuk menghitung biaya per orang.
                </p>
              )}
            </div>
          </div>

          {duration.error && (
            <p className="mt-3 text-xs font-medium text-red-700" role="alert">
              {duration.error}
            </p>
          )}

          {/* Duration readout bar */}
          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-[#285A43]/15 bg-[#DDE7D9]/45 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#292E2A]">
              <span className="font-semibold text-[#1D4232]">
                Durasi Perjalanan:
              </span>
              {duration.isValid ? (
                <span className="font-bold text-[#1D4232] tabular-nums">
                  {duration.days} Hari · {duration.nights} Malam
                </span>
              ) : (
                <span className="text-[#858980]">
                  Pilih tanggal berangkat & pulang (default sewa 1 hari)
                </span>
              )}
            </div>

            {duration.isValid && hasSelectedEquipment && (
              <button
                type="button"
                onClick={() => onSyncEquipmentDurations(duration.days)}
                className="self-start text-xs font-semibold text-[#285A43] underline underline-offset-4 transition-colors hover:text-[#1D4232] sm:self-auto"
              >
                Terapkan {duration.days} hari ke semua alat terpilih
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
