import { Car, Plus, Receipt, Ticket, Trash2, Utensils } from 'lucide-react';
import { OtherExpenses } from '../types/budget';
import { formatIDR, sanitizeNonNegativeInt } from '../utils/calculations';

interface OtherExpensesSectionProps {
  expenses: OtherExpenses;
  participants: number;
  onChangeExpenses: (next: OtherExpenses) => void;
}

function formatInputNumber(val: number): string {
  if (!val || val <= 0) return '';
  return new Intl.NumberFormat('id-ID').format(val);
}

export function OtherExpensesSection({
  expenses,
  participants,
  onChangeExpenses,
}: OtherExpensesSectionProps) {
  const safeParticipants = Math.max(0, Math.floor(participants || 0));
  const ticketTotal = (expenses.ticketPricePerPerson || 0) * safeParticipants;

  const handleAddRow = () => {
    const newId = `extra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    onChangeExpenses({
      ...expenses,
      additionalExpenses: [
        ...expenses.additionalExpenses,
        { id: newId, name: '', amount: 0 },
      ],
    });
  };

  const handleUpdateRow = (
    id: string,
    patch: Partial<{ name: string; amount: number }>,
  ) => {
    onChangeExpenses({
      ...expenses,
      additionalExpenses: expenses.additionalExpenses.map((row) =>
        row.id === id ? { ...row, ...patch } : row,
      ),
    });
  };

  const handleRemoveRow = (id: string) => {
    onChangeExpenses({
      ...expenses,
      additionalExpenses: expenses.additionalExpenses.filter(
        (row) => row.id !== id,
      ),
    });
  };

  return (
    <section
      id="expenses"
      className="scroll-mt-20 border-b border-[#292E2A]/10 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#285A43]">
            04 · Biaya Operasional
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#292E2A] sm:text-3xl">
            Pengeluaran Lainnya
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#858980] sm:text-base">
            Tambahkan biaya tiket masuk, konsumsi rombongan, transportasi, dan kebutuhan tambahan selama pendakian.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-[#292E2A]/10 bg-white divide-y divide-[#292E2A]/10">
          {/* A. Tiket Masuk / SIMAKSI */}
          <div className="p-5 sm:p-8">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
              <div className="md:col-span-5">
                <div className="flex items-center gap-2 text-base font-bold text-[#292E2A]">
                  <Ticket className="h-4 w-4 text-[#285A43]" />
                  <h3 className="font-display">Tiket Masuk / SIMAKSI</h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#858980]">
                  Masukkan harga tiket per orang. Total otomatis dikalikan jumlah peserta ({safeParticipants} orang).
                </p>
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="ticket-price-input"
                  className="block text-xs font-semibold text-[#292E2A]"
                >
                  Harga Tiket per Orang
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#858980]">
                    Rp
                  </span>
                  <input
                    id="ticket-price-input"
                    type="text"
                    inputMode="numeric"
                    value={formatInputNumber(expenses.ticketPricePerPerson)}
                    placeholder="0"
                    onChange={(e) =>
                      onChangeExpenses({
                        ...expenses,
                        ticketPricePerPerson: sanitizeNonNegativeInt(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 py-2.5 pl-10 pr-4 text-sm font-semibold text-[#292E2A] tabular-nums placeholder:text-[#858980] focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
                  />
                </div>
              </div>

              <div className="md:col-span-3 md:text-right">
                <span className="block text-xs text-[#858980]">
                  Subtotal Tiket ({safeParticipants} orang)
                </span>
                <span className="mt-1 block font-display text-lg font-bold text-[#1D4232] tabular-nums">
                  {formatIDR(ticketTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* B. Logistik */}
          <div className="p-5 sm:p-8">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
              <div className="md:col-span-5">
                <div className="flex items-center gap-2 text-base font-bold text-[#292E2A]">
                  <Utensils className="h-4 w-4 text-[#285A43]" />
                  <h3 className="font-display">Logistik Rombongan</h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#858980]">
                  Total biaya konsumsi bersama: makanan utama, air minum, camilan, kopi, dan bahan masak.
                </p>
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="logistics-input"
                  className="block text-xs font-semibold text-[#292E2A]"
                >
                  Total Biaya Logistik
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#858980]">
                    Rp
                  </span>
                  <input
                    id="logistics-input"
                    type="text"
                    inputMode="numeric"
                    value={formatInputNumber(expenses.logisticsTotal)}
                    placeholder="0"
                    onChange={(e) =>
                      onChangeExpenses({
                        ...expenses,
                        logisticsTotal: sanitizeNonNegativeInt(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 py-2.5 pl-10 pr-4 text-sm font-semibold text-[#292E2A] tabular-nums placeholder:text-[#858980] focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
                  />
                </div>
              </div>

              <div className="md:col-span-3 md:text-right">
                <span className="block text-xs text-[#858980]">
                  Subtotal Logistik
                </span>
                <span className="mt-1 block font-display text-lg font-bold text-[#1D4232] tabular-nums">
                  {formatIDR(expenses.logisticsTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* C. Transportasi */}
          <div className="p-5 sm:p-8">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
              <div className="md:col-span-5">
                <div className="flex items-center gap-2 text-base font-bold text-[#292E2A]">
                  <Car className="h-4 w-4 text-[#285A43]" />
                  <h3 className="font-display">Transportasi</h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#858980]">
                  Total biaya perjalanan pergi-pulang: sewa kendaraan, ojek basecamp, BBM, tol, dan parkir.
                </p>
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="transportation-input"
                  className="block text-xs font-semibold text-[#292E2A]"
                >
                  Total Biaya Transportasi
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#858980]">
                    Rp
                  </span>
                  <input
                    id="transportation-input"
                    type="text"
                    inputMode="numeric"
                    value={formatInputNumber(expenses.transportationTotal)}
                    placeholder="0"
                    onChange={(e) =>
                      onChangeExpenses({
                        ...expenses,
                        transportationTotal: sanitizeNonNegativeInt(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 py-2.5 pl-10 pr-4 text-sm font-semibold text-[#292E2A] tabular-nums placeholder:text-[#858980] focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
                  />
                </div>
              </div>

              <div className="md:col-span-3 md:text-right">
                <span className="block text-xs text-[#858980]">
                  Subtotal Transportasi
                </span>
                <span className="mt-1 block font-display text-lg font-bold text-[#1D4232] tabular-nums">
                  {formatIDR(expenses.transportationTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* D. Biaya Tambahan */}
          <div className="p-5 sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-base font-bold text-[#292E2A]">
                  <Receipt className="h-4 w-4 text-[#285A43]" />
                  <h3 className="font-display">Biaya Tambahan</h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#858980]">
                  Tambahkan pengeluaran lain seperti jasa porter, gas kaleng, P3K, atau dokumentasi.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddRow}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#285A43]/25 bg-[#DDE7D9]/45 px-4 py-2 text-xs font-semibold text-[#1D4232] transition-colors hover:bg-[#DDE7D9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Biaya</span>
              </button>
            </div>

            {expenses.additionalExpenses.length === 0 ? (
              <p className="mt-5 rounded-xl border border-dashed border-[#292E2A]/15 bg-[#F5F3EC]/40 px-4 py-4 text-center text-xs text-[#858980]">
                Belum ada biaya tambahan. Klik tombol Tambah Biaya jika diperlukan.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {expenses.additionalExpenses.map((row, idx) => (
                  <div
                    key={row.id}
                    className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="sm:col-span-6">
                      <input
                        type="text"
                        aria-label={`Nama biaya tambahan ${idx + 1}`}
                        value={row.name}
                        onChange={(e) =>
                          handleUpdateRow(row.id, { name: e.target.value })
                        }
                        placeholder="Contoh: Gas kaleng / Porter"
                        className="w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 px-3.5 py-2.5 text-sm text-[#292E2A] placeholder:text-[#858980] focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#858980]">
                          Rp
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          aria-label={`Nominal biaya tambahan ${idx + 1}`}
                          value={formatInputNumber(row.amount)}
                          placeholder="0"
                          onChange={(e) =>
                            handleUpdateRow(row.id, {
                              amount: sanitizeNonNegativeInt(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 py-2.5 pl-10 pr-3.5 text-sm font-semibold text-[#292E2A] tabular-nums placeholder:text-[#858980] focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end sm:col-span-1">
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(row.id)}
                        aria-label={`Hapus biaya ${row.name || idx + 1}`}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#292E2A]/15 text-[#858980] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
