# INFO NGESER — Kalkulator Anggaran Pendakian

A modern outdoor editorial single-page web application designed for groups of friends to plan hiking gear rentals, logistics, transport, and entrance fees, automatically calculating total group costs and estimated cost per person in Indonesian Rupiah (IDR).

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following core product decisions were confirmed during clarification and establish the baseline for implementation:

- **Bahasa Indonesia UI & IDR Localization**: All navigation, headings, form labels, equipment names, validation messages, and plain-text clipboard summaries will be presented in natural, friendly Bahasa Indonesia, with all monetary figures formatted in Indonesian Rupiah (`Rp`).
- **Interactive 3D Topographic Mountain Peak Accent**: The hero section pairs a cinematic mountain landscape photograph as the primary visual backdrop with a lightweight, interactive Three.js 3D topographic mountain peak relief sculpture featuring subtle contour elevation bands, interactive pointer orbit/tilt, on-demand rendering, and a clean static SVG contour fallback when WebGL is unavailable or reduced motion is preferred.
- **Pre-Filled Sample Trip with Instant Reset**: First-time visitors immediately experience a realistic, live calculation (sample trip to Gunung Prau with pre-selected group gear, logistics, and transport) alongside a one-click reset action to clear all fields and start from scratch.

---

## 1. Overview & Core Concept

- **What It Does**: INFO NGESER streamlines group hiking trip budgeting into four sequential, zero-friction sections on a single continuous page: basic trip details, an interactive equipment rental catalog with custom gear support, non-gear trip expenses (SIMAKSI tickets, logistics, transportation, custom costs), and a live-updating budget summary with cost-per-person calculation and plain-text sharing.
- **Target Audience / Persona**: Groups of friends and recreational hikers in Indonesia organizing weekend or multi-day mountain trips who want quick, transparent cost-splitting without spreadsheets or bloated trip-management software.
- **Key Value**: Eliminates manual spreadsheet errors and back-and-forth group chat math by keeping trip duration, per-day rental multipliers, participant headcount, and cost-per-person calculations synchronized in real time.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Arrival & Orientation**: User lands on a full-bleed cinematic Indonesian mountain hero with the tagline *"Plan less. Explore more."*, an interactive 3D topographic relief accent, and two clear actions (`Hitung Anggaran` and `Lihat Peralatan`).
  2. **Trip Setup (`Info Trip`)**: User enters mountain destination, departure date, return date, and participant count. Trip duration (`Hari` and `Malam`) updates automatically and serves as the default rental duration for newly added gear.
  3. **Equipment Selection (`Peralatan`)**: User browses the 8-item rental catalog, clicks `Tambah` to convert a card control into an inline quantity stepper (`- qty +`) and remove toggle, adjusts per-item rental durations in the selected gear list, or adds custom rental equipment.
  4. **Expense Entry (`Pengeluaran`)**: User enters SIMAKSI ticket price per person (auto-multiplied by participant count), group logistics, transportation, and dynamic custom expense rows.
  5. **Budget Review & Share (`Anggaran`)**: User views the prominent **Estimasi Biaya Per Orang** figure alongside an itemized breakdown, copies the formatted plain-text summary for group chat, or resets all data with one click.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Modern Outdoor Editorial meets minimalist digital utility—warm paper surfaces, restrained hairline borders, generous whitespace, unboxed typographic metadata, and zero generic dashboard clutter.
  - *Color Palette & Mood*:
    - Dominant Background Canvas: Warm Cream (`#F5F3EC`) and Soft Sand (`#E5E1D6`)
    - Elevated Input & Content Surfaces: Crisp White (`#FFFFFF`) with subtle hairline borders
    - Primary Brand & Action Accent: Forest Green (`#285A43`) and Deep Forest (`#1D4232`)
    - Secondary Botanical Accents: Sage Green (`#789477`) and Light Sage (`#DDE7D9`)
    - Typography Colors: Charcoal (`#292E2A`) for primary copy, Muted Gray (`#858980`) for helper labels
  - *Typography & Hierarchy*:
    - Display & Section Headings: `Plus Jakarta Sans` (`clamp(2.25rem, 4vw, 3.75rem)` hero title, balanced wrapping, tight tracking)
    - Body & UI Controls: `Manrope` (`15px–16px`, comfortable 1.5–1.65 line height)
    - Monetary Figures & Counts: `tabular-nums` alignment across all IDR totals, steppers, and summary rows
  - *Component Styling & Layout*:
    - Three-zone single-row top navigation (`INFO NGESER` wordmark — 4 single-line anchor links — `Mulai Hitung` primary CTA, collapsing to a compact mobile drawer).
    - Uniform `4:3` equipment catalog grid (4 columns desktop, 2 columns tablet, 1 column compact mobile) with consistent card baselines, zero pill badge clusters, and `1px` hairline separation.
    - Uncluttered budget summary card anchored by Forest Green `#285A43` visual emphasis on the per-person estimate without charts or analytics bloat.

- **Interactive Feedback & Motion**:
  - Smooth anchor scrolling between page sections.
  - Snappy button/stepper transitions (`150ms–200ms`, `cubic-bezier(0.16, 1, 0.3, 1)`), subtle card image hover scale, inline clipboard copy confirmation badge, and confirmation prompt/instant feedback on reset.
  - Full `prefers-reduced-motion` compliance across CSS transitions and the 3D topographic accent.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Interactive 3D Topographic Peak Accent via Three.js**
  - *Chosen Approach*: Build a compact, framed 3D procedural mountain peak terrain with layered contour elevation lines, warm/cool outdoor studio lighting, and damped pointer/orbit rotation inside an isolated canvas container—leaving all forms, cards, and budget numbers strictly 2D.
  - *Why*: Adds tactile outdoor craftsmanship and spatial depth without hurting form legibility, mobile scroll performance, or software-WebGL responsiveness.
  - *Alternatives Considered*: Full-screen 3D background (rejected for high GPU overhead and text contrast risk) or static SVG-only contours (rejected since user opted for interactive 3D).

- **Decision 2: Asset Strategy for Hero & 8 Equipment Catalog Cards**
  - *Chosen Approach*: Generate high-resolution photographic assets for the hero mountain landscape (`16:9`) and the primary studio gear items (`4:3`) within the 6-image generation budget, paired with bespoke architectural/technical studio SVG gear illustrations on matching warm-cream backdrops for the remaining secondary items, all wrapped with resilient error fallbacks.
  - *Why*: Respects platform image generation limits while guaranteeing zero broken images and uniform visual quality across all 8 catalog cards.
  - *Alternatives Considered*: External stock URLs (rejected due to unreliable availability and inconsistent studio lighting).

- **Decision 3: Client-Side State + LocalStorage Persistence**
  - *Chosen Approach*: Pure frontend React state backed by `localStorage` persistence, initialized with a realistic Gunung Prau sample trip on first visit and validated via pure TypeScript calculation utilities.
  - *Why*: Delivers instant zero-latency recalculations, works completely offline after load, and avoids unnecessary backend complexity.
  - *Alternatives Considered*: URL query-string serialization or server persistence (overkill for a focused single-user/friend-group calculator).

---

## 4. Technical Architecture & Data Strategy

- **Architecture & Component Diagram**:

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         Application Root & State                          │
│   (LocalStorage Sync + Sample Trip Defaults + Pure Budget Calculators)    │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │
          ┌───────────────────────────┼───────────────────────────┐
          ▼                           ▼                           ▼
┌───────────────────┐       ┌───────────────────┐       ┌───────────────────┐
│   Header & Hero   │       │  Calculator Flow  │       │  Summary & Footer │
│                   │       │                   │       │                   │
│ - Sticky Navbar   │       │ 1. Trip Info Form │       │ - Per-Person Hero │
│ - Mountain Photo  │       │ 2. Gear Catalog   │       │ - Item Breakdown  │
│ - 3D Topo Peak    │       │    & Custom Gear  │       │ - Copy Summary    │
│   (WebGL + SVG    │       │ 3. Other Expenses │       │ - Reset All Data  │
│    Fallback)      │       │    (Tickets/Log/  │       │ - Minimal Footer  │
└───────────────────┘       │     Trans/Extra)  │       └───────────────────┘
                            └───────────────────┘
```

- **Data Model & State**:
  - **TripInfo**: Destination name (`string`), departure date (`YYYY-MM-DD`), return date (`YYYY-MM-DD`), participants (`number >= 1`), and derived rental duration (`days >= 1`, `nights >= 0`).
  - **EquipmentSelection**: Selected catalog items and user-created custom items, each storing `id`, `name`, `pricePerDay`, `quantity`, `durationDays`, and `isCustom`.
  - **OtherExpenses**: `ticketPricePerPerson` (auto-multiplied by participants), `logisticsTotal`, `transportationTotal`, and `additionalExpenses[]` (`id`, `name`, `amount`).
  - **BudgetTotals (Derived)**: `equipmentSubtotal`, `ticketsSubtotal`, `logisticsTotal`, `transportationTotal`, `additionalSubtotal`, `grandTotal`, and `costPerPerson` (guarded against zero/invalid participants).

- **Interactive Component & State Mapping**:
  - **Date & Participant Controls**: Validate that return date is not earlier than departure date (clamping or surfacing inline Bahasa Indonesia guidance) and participant counts remain positive integers; duration updates automatically propagate as default durations for newly added gear.
  - **Catalog Cards & Selected Gear List**: Clicking `Tambah` inserts the item with `quantity: 1` and `durationDays` matching current trip duration; card action morphs into `- / qty / +` and remove controls; selected list lets users fine-tune duration per item or add custom gear with inline numeric validation.
  - **Other Expenses Form**: Currency inputs sanitize non-numeric characters and prevent negative values; custom expense rows can be appended or deleted dynamically with instant budget recalculation.
  - **Budget Summary Actions**: `Salin Ringkasan` formats a clean Bahasa Indonesia plain-text breakdown into `navigator.clipboard` with temporary confirmation feedback; `Reset Data` restores a clean blank slate (with option to restore sample trip or clear to zero).
