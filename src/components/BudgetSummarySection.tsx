import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { AppState, BudgetBreakdown, TripDurationInfo } from '../types/budget';
import { formatIDR, formatSummaryPlainText } from '../utils/calculations';

interface BudgetSummarySectionProps {
  state: AppState;
  breakdown: BudgetBreakdown;
  duration: TripDurationInfo;
  onResetAll: () => void;
  onLoadSample: () => void;
}

export function BudgetSummarySection({
  state,
  breakdown,
  duration,
  onResetAll,
  onLoadSample,
}: BudgetSummarySectionProps) {
  const [copied, setCopied] = useState(false);
  const [justReset, setJustReset] = useState(false);

  const handleCopySummary = async () => {
    const text = formatSummaryPlainText(state, breakdown, duration);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const handleReset = () => {
    onResetAll();
    setJustReset(true);
    window.setTimeout(() => setJustReset(false), 4000);
  };

  const breakdownRows = [
    {
      label: 'Total Sewa Peralatan',
      value: breakdown.equipmentSubtotal,
    },
    {
      label: 'Total Tiket Masuk / SIMAKSI',
      value: breakdown.ticketsSubtotal,
    },
    {
      label: 'Total Logistik',
      value: breakdown.logisticsTotal,
    },
    {
      label: 'Total Transportasi',
      value: breakdown.transportationTotal,
    },
    {
      label: 'Total Biaya Tambahan',
      value: breakdown.additionalSubtotal,
    },
  ];

  return (
    <section id="budget-summary" className="scroll-mt-20 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#285A43]">
              05 · Hasil Perhitungan
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#292E2A] sm:text-3xl">
              Anggaran Pendakianmu
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#858980] sm:text-base">
              Ringkasan otomatis diperbarui setiap kali kamu mengubah perlengkapan, biaya, atau jumlah peserta.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-2 rounded-xl bg-[#285A43] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4232] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43] focus-visible:ring-offset-2"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Ringkasan Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Salin Ringkasan</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-[#292E2A]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#292E2A] transition-colors duration-150 hover:bg-[#E5E1D6]/70 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43]"
            >
              <RotateCcw className="h-4 w-4 text-[#858980]" />
              <span>Reset Semua Data</span>
            </button>
          </div>
        </div>

        {justReset && (
          <div
            role="status"
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#285A43]/20 bg-[#DDE7D9]/60 px-4 py-3 text-sm text-[#1D4232]"
          >
            <span>Semua data kalkulator telah dikosongkan.</span>
            <button
              type="button"
              onClick={() => {
                onLoadSample();
                setJustReset(false);
              }}
              className="font-semibold underline underline-offset-4 hover:text-[#285A43]"
            >
              Kembalikan Contoh Trip
            </button>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Primary Result Focal Point: Estimated Cost Per Person */}
          <div className="flex flex-col justify-between rounded-2xl bg-[#1D4232] p-6 text-white sm:p-9 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#DDE7D9]">
                Estimasi Biaya Per Orang
              </p>

              {breakdown.hasValidParticipants ? (
                <div className="mt-4">
                  <p className="font-display text-4xl font-extrabold tracking-tight text-white tabular-nums sm:text-5xl">
                    {formatIDR(breakdown.costPerPerson)}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#DDE7D9]/90">
                    Patungan rata per pendaki untuk{' '}
                    <span className="font-semibold text-white tabular-nums">
                      {breakdown.participants} orang
                    </span>
                    {state.trip.destination.trim()
                      ? ` ke ${state.trip.destination.trim()}`
                      : ''}
                    .
                  </p>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="font-display text-3xl font-bold tracking-tight text-[#DDE7D9] sm:text-4xl">
                    —
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#DDE7D9]/85">
                    Masukkan jumlah peserta minimal 1 orang pada bagian Info Trip untuk menghitung estimasi biaya per orang.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-8 space-y-3 border-t border-white/15 pt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#DDE7D9]/80">Total Biaya Rombongan</span>
                <span className="font-display text-xl font-bold text-white tabular-nums">
                  {formatIDR(breakdown.totalGroupCost)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#DDE7D9]/80">Jumlah Peserta</span>
                <span className="font-semibold text-white tabular-nums">
                  {breakdown.participants} orang
                </span>
              </div>
              {duration.isValid && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#DDE7D9]/80">Durasi Perjalanan</span>
                  <span className="font-semibold text-white tabular-nums">
                    {duration.days} Hari · {duration.nights} Malam
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Itemized Breakdown */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#292E2A]/10 bg-white p-6 sm:p-8 lg:col-span-7">
            <div>
              <h3 className="font-display text-lg font-bold text-[#292E2A]">
                Rincian Komponen Biaya
              </h3>
              <p className="mt-1 text-xs text-[#858980]">
                Total Biaya Rombongan = Sewa Peralatan + Tiket Masuk + Logistik + Transportasi + Biaya Tambahan.
              </p>

              <dl className="mt-6 divide-y divide-[#292E2A]/10">
                {breakdownRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 py-3.5 text-sm"
                  >
                    <dt className="text-[#292E2A]/85">{row.label}</dt>
                    <dd className="font-semibold text-[#292E2A] tabular-nums">
                      {formatIDR(row.value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-4 border-t border-[#292E2A]/15 pt-4">
              <div className="flex items-center justify-between gap-4">
                <span className="font-display text-base font-bold text-[#292E2A]">
                  Total Biaya Rombongan
                </span>
                <span className="font-display text-2xl font-extrabold text-[#1D4232] tabular-nums">
                  {formatIDR(breakdown.totalGroupCost)}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-4 text-xs text-[#858980]">
                <span>Dibagi {breakdown.participants} peserta</span>
                <span className="font-semibold text-[#285A43] tabular-nums">
                  {breakdown.hasValidParticipants
                    ? `${formatIDR(breakdown.costPerPerson)} / orang`
                    : 'Menunggu jumlah peserta'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
