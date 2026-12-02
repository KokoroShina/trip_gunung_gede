export type GearSvgType = 'matras' | 'headlamp' | 'kompor' | 'generic';

export interface CatalogEquipment {
  id: string;
  name: string;
  category: string;
  pricePerDay: number;
  unitLabel: string;
  imagePath?: string;
  svgType?: GearSvgType;
  specNote: string;
}

export interface SelectedEquipmentItem {
  id: string;
  name: string;
  pricePerDay: number;
  quantity: number;
  durationDays: number;
  isCustom: boolean;
}

export interface AdditionalExpense {
  id: string;
  name: string;
  amount: number;
}

export interface TripInfo {
  destination: string;
  departureDate: string;
  returnDate: string;
  participants: number;
}

export interface OtherExpenses {
  ticketPricePerPerson: number;
  logisticsTotal: number;
  transportationTotal: number;
  additionalExpenses: AdditionalExpense[];
}

export type TrailRouteId = 'putri' | 'cibodas' | 'selabintana';

export interface TrailCheckpoint {
  id: string;
  name: string;
  elevationMeters: number;
  distanceKm: number;
  minutesFromPrev: number;
  note?: string;
  hasWaterSource?: boolean;
  isSteep?: boolean;
}

export interface TrailRoute {
  id: TrailRouteId;
  name: string;
  subtitle: string;
  gateLabel: string;
  checkpoints: TrailCheckpoint[];
}

export interface TrekkingPlan {
  routeId: TrailRouteId;
  startCheckpointId: string;
  endCheckpointId: string;
  paceMultiplier: number;
  startTime: string;
}

export interface AppState {
  trip: TripInfo;
  trekking: TrekkingPlan;
  selectedEquipment: SelectedEquipmentItem[];
  expenses: OtherExpenses;
}

export interface TripDurationInfo {
  days: number;
  nights: number;
  isValid: boolean;
  error: string | null;
}

export interface BudgetBreakdown {
  equipmentSubtotal: number;
  ticketsSubtotal: number;
  logisticsTotal: number;
  transportationTotal: number;
  additionalSubtotal: number;
  totalGroupCost: number;
  costPerPerson: number;
  hasValidParticipants: boolean;
  participants: number;
}
