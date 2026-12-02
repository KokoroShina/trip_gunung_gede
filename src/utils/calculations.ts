import { formatMinutesToDuration, TRAIL_ROUTES } from '../data/trailRoutes';
import {
  AppState,
  BudgetBreakdown,
  TripDurationInfo,
} from '../types/budget';

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return 'Rp' + new Intl.NumberFormat('id-ID').format(safe);
}

export function sanitizeNonNegativeInt(rawValue: string): number {
  const digits = rawValue.replace(/[^\d]/g, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function calculateTripDuration(
  departureDate: string,
  returnDate: string,
): TripDurationInfo {
  if (!departureDate || !returnDate) {
    return {
      days: 1,
      nights: 0,
      isValid: false,
      error: null,
    };
  }

  const depParts = departureDate.split('-').map(Number);
  const retParts = returnDate.split('-').map(Number);

  if (
    depParts.length !== 3 ||
    retParts.length !== 3 ||
    depParts.some(Number.isNaN) ||
    retParts.some(Number.isNaN)
  ) {
    return {
      days: 1,
      nights: 0,
      isValid: false,
      error: 'Format tanggal tidak valid.',
    };
  }

  const depUtc = Date.UTC(depParts[0], depParts[1] - 1, depParts[2]);
  const retUtc = Date.UTC(retParts[0], retParts[1] - 1, retParts[2]);
  const diffDays = Math.round((retUtc - depUtc) / 86_400_000);

  if (diffDays < 0) {
    return {
      days: 1,
      nights: 0,
      isValid: false,
      error: 'Tanggal pulang harus sama atau setelah tanggal berangkat.',
    };
  }

  return {
    days: diffDays + 1,
    nights: diffDays,
    isValid: true,
    error: null,
  };
}

export function calculateBudget(state: AppState): BudgetBreakdown {
  const participants = Math.max(0, Math.floor(state.trip.participants || 0));

  const equipmentSubtotal = state.selectedEquipment.reduce((sum, item) => {
    const price = Math.max(0, item.pricePerDay || 0);
    const qty = Math.max(0, Math.floor(item.quantity || 0));
    const days = Math.max(1, Math.floor(item.durationDays || 1));
    return sum + price * qty * days;
  }, 0);

  const ticketsSubtotal =
    Math.max(0, state.expenses.ticketPricePerPerson || 0) * participants;
  const logisticsTotal = Math.max(0, state.expenses.logisticsTotal || 0);
  const transportationTotal = Math.max(0, state.expenses.transportationTotal || 0);
  const additionalSubtotal = state.expenses.additionalExpenses.reduce(
    (sum, item) => sum + Math.max(0, item.amount || 0),
    0,
  );

  const totalGroupCost =
    equipmentSubtotal +
    ticketsSubtotal +
    logisticsTotal +
    transportationTotal +
    additionalSubtotal;

  const hasValidParticipants = participants > 0;
  const costPerPerson = hasValidParticipants
    ? Math.round(totalGroupCost / participants)
    : 0;

  return {
    equipmentSubtotal,
    ticketsSubtotal,
    logisticsTotal,
    transportationTotal,
    additionalSubtotal,
    totalGroupCost,
    costPerPerson,
    hasValidParticipants,
    participants,
  };
}

export function formatSummaryPlainText(
  state: AppState,
  breakdown: BudgetBreakdown,
  duration: TripDurationInfo,
): string {
  const destination = state.trip.destination.trim() || 'Pendakian Belum Dinamai';
  const dateRange =
    state.trip.departureDate && state.trip.returnDate && duration.isValid
      ? `${state.trip.departureDate} s/d ${state.trip.returnDate} (${duration.days} Hari ${duration.nights} Malam)`
      : 'Tanggal belum ditentukan';

  const route =
    TRAIL_ROUTES.find((r) => r.id === state.trekking?.routeId) || TRAIL_ROUTES[0];
  const startIdx = Math.max(
    0,
    route.checkpoints.findIndex((c) => c.id === state.trekking?.startCheckpointId),
  );
  const endIdxRaw = route.checkpoints.findIndex(
    (c) => c.id === state.trekking?.endCheckpointId,
  );
  const endIdx = endIdxRaw >= startIdx ? endIdxRaw : route.checkpoints.length - 1;
  const segSlice = route.checkpoints.slice(startIdx, endIdx + 1);
  const totalMinutes = segSlice
    .slice(1)
    .reduce(
      (sum, cp) => sum + Math.round(cp.minutesFromPrev * (state.trekking?.paceMultiplier || 1)),
      0,
    );
  const totalDistKm =
    segSlice.length > 1
      ? (segSlice[segSlice.length - 1].distanceKm - segSlice[0].distanceKm).toFixed(1)
      : '0';

  const gearLines =
    state.selectedEquipment.length > 0
      ? state.selectedEquipment
          .map(
            (item) =>
              `- ${item.name} (${item.quantity}x × ${item.durationDays} hari): ${formatIDR(
                item.pricePerDay * item.quantity * item.durationDays,
              )}`,
          )
          .join('\n')
      : '- Tidak ada sewa peralatan';

  const extraLines =
    state.expenses.additionalExpenses.length > 0
      ? state.expenses.additionalExpenses
          .map(
            (row) =>
              `- ${row.name.trim() || 'Biaya Tambahan'}: ${formatIDR(row.amount)}`,
          )
          .join('\n')
      : '- Tidak ada biaya tambahan';

  const perPersonLine = breakdown.hasValidParticipants
    ? formatIDR(breakdown.costPerPerson)
    : 'Belum dapat dihitung (peserta 0)';

  return [
    `INFO NGESER — Ringkasan Anggaran Pendakian`,
    `Destinasi: ${destination}`,
    `Jadwal: ${dateRange}`,
    `Jumlah Peserta: ${breakdown.participants} orang`,
    `Estimasi Trek (${route.name}): ${segSlice[0]?.name} -> ${segSlice[segSlice.length - 1]?.name} (±${formatMinutesToDuration(totalMinutes)} · ${totalDistKm} km)`,
    ``,
    `RINCIAN SEWA PERALATAN (${formatIDR(breakdown.equipmentSubtotal)}):`,
    gearLines,
    ``,
    `PENGELUARAN LAINNYA:`,
    `- Tiket Masuk / SIMAKSI: ${formatIDR(breakdown.ticketsSubtotal)}`,
    `- Logistik Rombongan: ${formatIDR(breakdown.logisticsTotal)}`,
    `- Transportasi: ${formatIDR(breakdown.transportationTotal)}`,
    extraLines,
    ``,
    `TOTAL BIAYA ROMBONGAN: ${formatIDR(breakdown.totalGroupCost)}`,
    `ESTIMASI PATUNGAN PER ORANG: ${perPersonLine}`,
    ``,
    `Plan less. Explore more. — INFO NGESER`,
  ].join('\n');
}
