import { useEffect, useMemo, useState } from 'react';
import { BudgetSummarySection } from './components/BudgetSummarySection';
import { EquipmentCatalogSection } from './components/EquipmentCatalogSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { TopographicPeak3D } from './components/TopographicPeak3D';
import { Navbar } from './components/Navbar';
import { OtherExpensesSection } from './components/OtherExpensesSection';
import { RouteEstimatorSection } from './components/RouteEstimatorSection';
import { TripInfoSection } from './components/TripInfoSection';
import { DEFAULT_SAMPLE_STATE, EMPTY_STATE } from './data/equipmentCatalog';
import { AppState, CatalogEquipment, TrekkingPlan, TripInfo } from './types/budget';
import { calculateBudget, calculateTripDuration } from './utils/calculations';

const STORAGE_KEY = 'info_ngeser_budget_state_v3';

function loadInitialState(): AppState {
  if (typeof window === 'undefined') return DEFAULT_SAMPLE_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAMPLE_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.trip ||
      !Array.isArray(parsed.selectedEquipment) ||
      !parsed.expenses
    ) {
      return DEFAULT_SAMPLE_STATE;
    }
    return {
      trip: {
        destination: String(parsed.trip.destination ?? ''),
        departureDate: String(parsed.trip.departureDate ?? ''),
        returnDate: String(parsed.trip.returnDate ?? ''),
        participants: Number(parsed.trip.participants ?? 0),
      },
      trekking: parsed.trekking
        ? {
            routeId: parsed.trekking.routeId || 'putri',
            startCheckpointId:
              String(parsed.trekking.startCheckpointId || 'putri-gerbang'),
            endCheckpointId:
              String(parsed.trekking.endCheckpointId || 'putri-puncak-gede'),
            paceMultiplier: Number(parsed.trekking.paceMultiplier) || 1,
            startTime: String(parsed.trekking.startTime || '07:00'),
          }
        : DEFAULT_SAMPLE_STATE.trekking,
      selectedEquipment: parsed.selectedEquipment.map((item) => ({
        id: String(item.id),
        name: String(item.name),
        pricePerDay: Math.max(0, Number(item.pricePerDay) || 0),
        quantity: Math.max(1, Number(item.quantity) || 1),
        durationDays: Math.max(1, Number(item.durationDays) || 1),
        isCustom: Boolean(item.isCustom),
      })),
      expenses: {
        ticketPricePerPerson: Math.max(
          0,
          Number(parsed.expenses.ticketPricePerPerson) || 0,
        ),
        logisticsTotal: Math.max(0, Number(parsed.expenses.logisticsTotal) || 0),
        transportationTotal: Math.max(
          0,
          Number(parsed.expenses.transportationTotal) || 0,
        ),
        additionalExpenses: Array.isArray(parsed.expenses.additionalExpenses)
          ? parsed.expenses.additionalExpenses.map((row) => ({
              id: String(row.id),
              name: String(row.name ?? ''),
              amount: Math.max(0, Number(row.amount) || 0),
            }))
          : [],
      },
    };
  } catch {
    return DEFAULT_SAMPLE_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const duration = useMemo(
    () =>
      calculateTripDuration(state.trip.departureDate, state.trip.returnDate),
    [state.trip.departureDate, state.trip.returnDate],
  );

  const breakdown = useMemo(() => calculateBudget(state), [state]);

  const handleTripChange = (nextTrip: TripInfo) => {
    const prevDays = duration.days;
    const nextDuration = calculateTripDuration(
      nextTrip.departureDate,
      nextTrip.returnDate,
    );

    setState((prev) => ({
      ...prev,
      trip: nextTrip,
      selectedEquipment:
        nextDuration.isValid && nextDuration.days !== prevDays
          ? prev.selectedEquipment.map((item) =>
              item.durationDays === prevDays
                ? { ...item, durationDays: nextDuration.days }
                : item,
            )
          : prev.selectedEquipment,
    }));
  };

  const handleTrekkingChange = (nextTrekking: TrekkingPlan) => {
    setState((prev) => ({
      ...prev,
      trekking: nextTrekking,
    }));
  };

  const handleAddCatalogItem = (item: CatalogEquipment) => {
    setState((prev) => {
      const existing = prev.selectedEquipment.find((s) => s.id === item.id);
      if (existing) {
        return {
          ...prev,
          selectedEquipment: prev.selectedEquipment.map((s) =>
            s.id === item.id ? { ...s, quantity: s.quantity + 1 } : s,
          ),
        };
      }
      return {
        ...prev,
        selectedEquipment: [
          ...prev.selectedEquipment,
          {
            id: item.id,
            name: item.name,
            pricePerDay: item.pricePerDay,
            quantity: 1,
            durationDays: duration.days,
            isCustom: false,
          },
        ],
      };
    });
  };

  const handleUpdateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(id);
      return;
    }
    setState((prev) => ({
      ...prev,
      selectedEquipment: prev.selectedEquipment.map((item) =>
        item.id === id ? { ...item, quantity } : item,
      ),
    }));
  };

  const handleUpdateDuration = (id: string, durationDays: number) => {
    const safeDays = Math.max(1, Math.floor(durationDays || 1));
    setState((prev) => ({
      ...prev,
      selectedEquipment: prev.selectedEquipment.map((item) =>
        item.id === id ? { ...item, durationDays: safeDays } : item,
      ),
    }));
  };

  const handleRemoveItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      selectedEquipment: prev.selectedEquipment.filter((item) => item.id !== id),
    }));
  };

  const handleAddCustomItem = (custom: {
    name: string;
    pricePerDay: number;
    quantity: number;
    durationDays: number;
  }) => {
    const customId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({
      ...prev,
      selectedEquipment: [
        ...prev.selectedEquipment,
        {
          id: customId,
          name: custom.name,
          pricePerDay: custom.pricePerDay,
          quantity: custom.quantity,
          durationDays: custom.durationDays,
          isCustom: true,
        },
      ],
    }));
  };

  const handleSyncEquipmentDurations = (days: number) => {
    const safeDays = Math.max(1, days);
    setState((prev) => ({
      ...prev,
      selectedEquipment: prev.selectedEquipment.map((item) => ({
        ...item,
        durationDays: safeDays,
      })),
    }));
  };

  const handleResetAll = () => {
    setState(EMPTY_STATE);
  };

  const handleLoadSample = () => {
    setState(DEFAULT_SAMPLE_STATE);
  };

  return (
    <div className="min-h-screen bg-[#F5F3EC] text-[#292E2A]">
      <Navbar />

      <main>
        <HeroSection destinationName={state.trip.destination} />

        <section className="w-full py-12 sm:py-16 lg:py-20 bg-[#152D22]">
          <TopographicPeak3D destinationName={state.trip.destination} />
        </section>

        <TripInfoSection
          trip={state.trip}
          duration={duration}
          onChangeTrip={handleTripChange}
          onLoadSample={handleLoadSample}
          onSyncEquipmentDurations={handleSyncEquipmentDurations}
          hasSelectedEquipment={state.selectedEquipment.length > 0}
        />

        <RouteEstimatorSection
          trekking={state.trekking}
          onChangeTrekking={handleTrekkingChange}
        />

        <EquipmentCatalogSection
          selectedEquipment={state.selectedEquipment}
          defaultDurationDays={duration.days}
          onAddCatalogItem={handleAddCatalogItem}
          onUpdateQuantity={handleUpdateQuantity}
          onUpdateDuration={handleUpdateDuration}
          onRemoveItem={handleRemoveItem}
          onAddCustomItem={handleAddCustomItem}
        />

        <OtherExpensesSection
          expenses={state.expenses}
          participants={state.trip.participants}
          onChangeExpenses={(nextExpenses) =>
            setState((prev) => ({ ...prev, expenses: nextExpenses }))
          }
        />

        <BudgetSummarySection
          state={state}
          breakdown={breakdown}
          duration={duration}
          onResetAll={handleResetAll}
          onLoadSample={handleLoadSample}
        />
      </main>

      <Footer />
    </div>
  );
}
