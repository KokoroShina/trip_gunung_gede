import { useState } from 'react';
import { Minus, PackagePlus, Plus, Trash2 } from 'lucide-react';
import { EQUIPMENT_CATALOG } from '../data/equipmentCatalog';
import {
  CatalogEquipment,
  SelectedEquipmentItem,
} from '../types/budget';
import { formatIDR, sanitizeNonNegativeInt } from '../utils/calculations';
import { GearSvgIllustration } from './GearSvgIllustration';

interface EquipmentCatalogSectionProps {
  selectedEquipment: SelectedEquipmentItem[];
  defaultDurationDays: number;
  onAddCatalogItem: (item: CatalogEquipment) => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onUpdateDuration: (id: string, durationDays: number) => void;
  onRemoveItem: (id: string) => void;
  onAddCustomItem: (item: {
    name: string;
    pricePerDay: number;
    quantity: number;
    durationDays: number;
  }) => void;
}

export function EquipmentCatalogSection({
  selectedEquipment,
  defaultDurationDays,
  onAddCatalogItem,
  onUpdateQuantity,
  onUpdateDuration,
  onRemoveItem,
  onAddCustomItem,
}: EquipmentCatalogSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Custom equipment form state
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [customQuantity, setCustomQuantity] = useState('1');
  const [customDuration, setCustomDuration] = useState<string>('');
  const [customError, setCustomError] = useState<string | null>(null);

  const effectiveCustomDuration =
    customDuration === '' ? defaultDurationDays : Math.max(1, sanitizeNonNegativeInt(customDuration));

  const equipmentSubtotal = selectedEquipment.reduce(
    (sum, item) => sum + item.pricePerDay * item.quantity * item.durationDays,
    0,
  );

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customName.trim();
    const parsedPrice = sanitizeNonNegativeInt(customPrice);
    const parsedQty = Math.max(1, sanitizeNonNegativeInt(customQuantity));
    const parsedDays = Math.max(1, effectiveCustomDuration);

    if (!trimmedName) {
      setCustomError('Nama peralatan wajib diisi.');
      return;
    }
    if (parsedPrice <= 0) {
      setCustomError('Masukkan harga sewa per hari yang valid (lebih dari Rp0).');
      return;
    }

    onAddCustomItem({
      name: trimmedName,
      pricePerDay: parsedPrice,
      quantity: parsedQty,
      durationDays: parsedDays,
    });

    setCustomName('');
    setCustomPrice('');
    setCustomQuantity('1');
    setCustomDuration('');
    setCustomError(null);
  };

  return (
    <section
      id="equipment"
      className="scroll-mt-20 border-b border-[#292E2A]/10 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#285A43]">
            03 · Katalog Sewa Alat
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#292E2A] sm:text-3xl">
            Siapkan Perlengkapan
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#858980] sm:text-base">
            Pilih perlengkapan yang dibutuhkan rombonganmu. Harga di bawah merupakan estimasi referensi sewa per hari.
          </p>
        </div>

        {/* 8-Item Equipment Catalog Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EQUIPMENT_CATALOG.map((item) => {
            const selected = selectedEquipment.find((s) => s.id === item.id);
            const showPhoto = Boolean(item.imagePath && !failedImages[item.id]);

            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#292E2A]/10 bg-white transition-transform duration-200 hover:-translate-y-0.5"
              >
                {/* 4:3 visual media frame */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E5E1D6]">
                  {showPhoto ? (
                    <img
                      src={item.imagePath}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <GearSvgIllustration type={item.svgType} label={item.name} />
                  )}
                </div>

                {/* Card content */}
                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <p className="text-xs text-[#858980]">
                      {item.category}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold text-[#292E2A]">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#858980]">
                      {item.specNote}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#292E2A]/8">
                    <div className="flex items-baseline gap-1">
                      <span className="text-base font-bold text-[#1D4232] tabular-nums">
                        {formatIDR(item.pricePerDay)}
                      </span>
                      <span className="text-xs text-[#858980]">
                        / {item.unitLabel}
                      </span>
                    </div>

                    <div className="mt-3">
                      {!selected ? (
                        <button
                          type="button"
                          onClick={() => onAddCatalogItem(item)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#285A43] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4232] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43] focus-visible:ring-offset-2"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Tambah</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="flex flex-1 items-center justify-between rounded-xl border border-[#285A43]/25 bg-[#DDE7D9]/45 p-1">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.id, selected.quantity - 1)
                              }
                              aria-label={`Kurangi jumlah ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#1D4232] transition-colors hover:bg-[#F5F3EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-2 text-sm font-bold text-[#1D4232] tabular-nums">
                              {selected.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.id, selected.quantity + 1)
                              }
                              aria-label={`Tambah jumlah ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#1D4232] transition-colors hover:bg-[#F5F3EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`Hapus ${item.name}`}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#292E2A]/15 text-[#858980] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Selected Equipment Summary + Custom Equipment Form */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Selected Equipment List */}
          <div className="rounded-2xl border border-[#292E2A]/10 bg-white p-5 sm:p-7 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#292E2A]/10 pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#292E2A]">
                  Daftar Perlengkapan Dipilih
                </h3>
                <p className="mt-0.5 text-xs text-[#858980]">
                  Sesuaikan jumlah unit atau durasi sewa tiap barang secara langsung.
                </p>
              </div>
              <span className="text-sm font-semibold text-[#285A43] tabular-nums">
                {selectedEquipment.length} jenis alat
              </span>
            </div>

            {selectedEquipment.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-[#292E2A]">
                  Belum ada perlengkapan yang dipilih.
                </p>
                <p className="mt-1 text-xs text-[#858980]">
                  Klik tombol Tambah pada katalog di atas atau tambahkan peralatan kustom di samping.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#292E2A]/10">
                {selectedEquipment.map((item) => {
                  const lineTotal =
                    item.pricePerDay * item.quantity * item.durationDays;

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-[#292E2A]">
                            {item.name}
                          </span>
                          {item.isCustom && (
                            <span className="text-xs text-[#789477]">
                              · Kustom
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#858980] tabular-nums">
                          {formatIDR(item.pricePerDay)} / unit / hari
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {/* Quantity stepper */}
                        <div className="flex items-center rounded-lg border border-[#292E2A]/15 bg-[#F5F3EC]/60 p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.id, item.quantity - 1)
                            }
                            aria-label={`Kurangi unit ${item.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-[#292E2A] hover:bg-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[2.25rem] text-center text-xs font-bold text-[#292E2A] tabular-nums">
                            {item.quantity}x
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.id, item.quantity + 1)
                            }
                            aria-label={`Tambah unit ${item.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-[#292E2A] hover:bg-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Duration editable control */}
                        <label className="flex items-center gap-1.5 rounded-lg border border-[#292E2A]/15 bg-[#F5F3EC]/60 px-2.5 py-1 text-xs text-[#292E2A]">
                          <input
                            type="text"
                            inputMode="numeric"
                            aria-label={`Durasi sewa ${item.name} dalam hari`}
                            value={String(item.durationDays)}
                            onChange={(e) => {
                              const days = Math.max(
                                1,
                                sanitizeNonNegativeInt(e.target.value),
                              );
                              onUpdateDuration(item.id, days);
                            }}
                            className="w-7 bg-transparent text-center font-bold tabular-nums focus:outline-none"
                          />
                          <span className="text-[#858980]">hari</span>
                        </label>

                        {/* Line subtotal */}
                        <div className="min-w-[6.5rem] text-right text-sm font-bold text-[#1D4232] tabular-nums">
                          {formatIDR(lineTotal)}
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Hapus ${item.name} dari daftar`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#858980] transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between border-t border-[#292E2A]/10 pt-4">
              <span className="text-sm font-semibold text-[#292E2A]">
                Subtotal Sewa Peralatan
              </span>
              <span className="font-display text-lg font-bold text-[#1D4232] tabular-nums">
                {formatIDR(equipmentSubtotal)}
              </span>
            </div>
          </div>

          {/* Add Custom Equipment Form */}
          <form
            onSubmit={handleCustomSubmit}
            className="rounded-2xl border border-[#292E2A]/10 bg-white p-5 sm:p-7 lg:col-span-5"
          >
            <div className="flex items-center gap-2 border-b border-[#292E2A]/10 pb-4">
              <PackagePlus className="h-5 w-5 text-[#285A43]" />
              <div>
                <h3 className="font-display text-lg font-bold text-[#292E2A]">
                  Tambah Perlengkapan Kustom
                </h3>
                <p className="text-xs text-[#858980]">
                  Punya perlengkapan tambahan di luar katalog? Masukkan di sini.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="custom-gear-name"
                  className="block text-sm font-semibold text-[#292E2A]"
                >
                  Nama Peralatan
                </label>
                <input
                  id="custom-gear-name"
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Contoh: Flysheet 3x4m / Jaket Gunung"
                  className="mt-1.5 w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 px-3.5 py-2.5 text-sm text-[#292E2A] placeholder:text-[#858980] focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-gear-price"
                  className="block text-sm font-semibold text-[#292E2A]"
                >
                  Harga Sewa per Hari (Rp)
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#858980]">
                    Rp
                  </span>
                  <input
                    id="custom-gear-price"
                    type="text"
                    inputMode="numeric"
                    value={customPrice}
                    onChange={(e) =>
                      setCustomPrice(e.target.value.replace(/[^\d]/g, ''))
                    }
                    placeholder="15000"
                    className="w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 py-2.5 pl-10 pr-3.5 text-sm text-[#292E2A] tabular-nums placeholder:text-[#858980] focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="custom-gear-qty"
                    className="block text-sm font-semibold text-[#292E2A]"
                  >
                    Jumlah Unit
                  </label>
                  <input
                    id="custom-gear-qty"
                    type="text"
                    inputMode="numeric"
                    value={customQuantity}
                    onChange={(e) =>
                      setCustomQuantity(e.target.value.replace(/[^\d]/g, ''))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 px-3.5 py-2.5 text-sm text-[#292E2A] tabular-nums focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="custom-gear-days"
                    className="block text-sm font-semibold text-[#292E2A]"
                  >
                    Durasi (Hari)
                  </label>
                  <input
                    id="custom-gear-days"
                    type="text"
                    inputMode="numeric"
                    value={
                      customDuration === ''
                        ? String(defaultDurationDays)
                        : customDuration
                    }
                    onChange={(e) =>
                      setCustomDuration(e.target.value.replace(/[^\d]/g, ''))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#292E2A]/15 bg-[#F5F3EC]/50 px-3.5 py-2.5 text-sm text-[#292E2A] tabular-nums focus:border-[#285A43] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#285A43]/20"
                  />
                </div>
              </div>

              {customError && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {customError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#285A43] px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4232] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#285A43] focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah ke Daftar</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
