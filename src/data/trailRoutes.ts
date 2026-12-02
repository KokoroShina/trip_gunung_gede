import { TrailRoute } from '../types/budget';

export const TNGGP_MAP_PDF_PATH = '/assets/aistudio/peta-pendakian-tnggp_de8d8dcf.pdf';

/**
 * Data pos, ketinggian (m dpl), jarak (km), dan estimasi waktu tempuh
 * bersumber langsung dari Peta Pendakian Resmi TNGGP (JICA).
 */
export const TRAIL_ROUTES: TrailRoute[] = [
  {
    id: 'putri',
    name: 'Jalur Gunungputri (Cipanas)',
    subtitle: 'Rute langsung menuju Alun-alun Timur Suryakencana & Puncak Gede',
    gateLabel: 'Gerbang Gunungputri · Cianjur',
    checkpoints: [
      {
        id: 'putri-gerbang',
        name: 'Gerbang Gunungputri',
        elevationMeters: 1525,
        distanceKm: 0,
        minutesFromPrev: 0,
        note: 'Pos pemeriksaan SIMAKSI & awal pendakian',
      },
      {
        id: 'putri-tanah-merah',
        name: 'Tanah Merah',
        elevationMeters: 1750,
        distanceKm: 1.2,
        minutesFromPrev: 45,
        note: 'Jalur tanah ladang & transisi hutan',
      },
      {
        id: 'putri-shelter-baru',
        name: 'Shelter Baru',
        elevationMeters: 1850,
        distanceKm: 2.0,
        minutesFromPrev: 30,
        note: 'Area istirahat beratap pertama',
      },
      {
        id: 'putri-legok-leunca',
        name: 'Legok Leunca',
        elevationMeters: 1962,
        distanceKm: 2.8,
        minutesFromPrev: 45,
        note: 'Hutan montana mulai rapat',
      },
      {
        id: 'putri-buntut-lutung',
        name: 'Buntut Lutung',
        elevationMeters: 2262,
        distanceKm: 3.7,
        minutesFromPrev: 60,
        note: 'Tanjakan akar pohon cukup konsisten',
        isSteep: true,
      },
      {
        id: 'putri-lawang-saketeng',
        name: 'Lawang Saketeng',
        elevationMeters: 2412,
        distanceKm: 4.5,
        minutesFromPrev: 45,
        note: 'Gerbang alam menuju punggungan atas',
      },
      {
        id: 'putri-simpang-maleber',
        name: 'Simpang Maleber',
        elevationMeters: 2675,
        distanceKm: 5.3,
        minutesFromPrev: 60,
        note: 'Menjelang batas vegetasi cantigi',
        isSteep: true,
      },
      {
        id: 'putri-suryakencana-timur',
        name: 'Alun-alun Timur Suryakencana',
        elevationMeters: 2750,
        distanceKm: 5.8,
        minutesFromPrev: 30,
        note: 'Area camp utama & padang edelweiss timur',
      },
      {
        id: 'putri-suryakencana-barat',
        name: 'Alun-alun Barat Suryakencana',
        elevationMeters: 2750,
        distanceKm: 7.0,
        minutesFromPrev: 30,
        note: 'Sumber air bersih sepanjang musim dekat shelter',
        hasWaterSource: true,
      },
      {
        id: 'putri-puncak-gede',
        name: 'Puncak Gunung Gede',
        elevationMeters: 2962,
        distanceKm: 7.9,
        minutesFromPrev: 65,
        note: 'Jalur terjal berbatu menuju bibir Kawah Ratu',
        isSteep: true,
      },
    ],
  },
  {
    id: 'cibodas',
    name: 'Jalur Mandalawangi (Cibodas)',
    subtitle: 'Rute klasik via Telaga Biru, Air Panas & Kandang Badak',
    gateLabel: 'Gerbang Mandalawangi · Cibodas',
    checkpoints: [
      {
        id: 'cibodas-kantor',
        name: 'Kantor Mandalawangi',
        elevationMeters: 1375,
        distanceKm: 0,
        minutesFromPrev: 0,
        note: 'Pos pemeriksaan tiket & briefing awal',
      },
      {
        id: 'cibodas-telaga-biru',
        name: 'Telaga Biru',
        elevationMeters: 1525,
        distanceKm: 1.5,
        minutesFromPrev: 45,
        note: 'Danau kecil di tengah hutan hujan tropis',
      },
      {
        id: 'cibodas-panyangcangan',
        name: 'Shelter Panyangcangan',
        elevationMeters: 1650,
        distanceKm: 2.8,
        minutesFromPrev: 45,
        note: 'Persimpangan menuju Curug Cibeureum',
        hasWaterSource: true,
      },
      {
        id: 'cibodas-rawa-denok',
        name: 'Rawa Denok I & II',
        elevationMeters: 1887,
        distanceKm: 4.3,
        minutesFromPrev: 60,
        note: 'Jalur batu tertata dengan jembatan kayu',
      },
      {
        id: 'cibodas-air-panas',
        name: 'Sungai Air Panas',
        elevationMeters: 2137,
        distanceKm: 5.7,
        minutesFromPrev: 60,
        note: 'Melintasi aliran air panas belerang yang licin',
        hasWaterSource: true,
        isSteep: true,
      },
      {
        id: 'cibodas-kandang-batu',
        name: 'Kandang Batu',
        elevationMeters: 2200,
        distanceKm: 6.2,
        minutesFromPrev: 30,
        note: 'Tersedia sumber air bersih & shelter',
        hasWaterSource: true,
      },
      {
        id: 'cibodas-kandang-badak',
        name: 'Kandang Badak',
        elevationMeters: 2400,
        distanceKm: 7.4,
        minutesFromPrev: 60,
        note: 'Camp hub & simpang Puncak Gede / Pangrango',
        hasWaterSource: true,
      },
      {
        id: 'cibodas-tanjakan-rantai',
        name: 'Tanjakan Rantai',
        elevationMeters: 2650,
        distanceKm: 8.3,
        minutesFromPrev: 75,
        note: 'Dinding batu sangat curam dengan tali pengaman',
        isSteep: true,
      },
      {
        id: 'cibodas-puncak-gede',
        name: 'Puncak Gunung Gede',
        elevationMeters: 2962,
        distanceKm: 9.4,
        minutesFromPrev: 75,
        note: 'Total ~2,5 jam dari Kandang Badak (4 jam ke Pangrango)',
        isSteep: true,
      },
    ],
  },
  {
    id: 'selabintana',
    name: 'Jalur Selabintana (Sukabumi)',
    subtitle: 'Rute panjang dari selatan langsung menembus Alun-alun Barat Suryakencana',
    gateLabel: 'Gerbang Selabintana · Sukabumi',
    checkpoints: [
      {
        id: 'selabintana-kantor',
        name: 'Kantor Selabintana',
        elevationMeters: 1137,
        distanceKm: 0,
        minutesFromPrev: 0,
        note: 'Titik awal selatan (ketinggian terendah)',
      },
      {
        id: 'selabintana-cigeber',
        name: 'Pos Cigeber',
        elevationMeters: 1830,
        distanceKm: 3.6,
        minutesFromPrev: 135,
        note: 'Hutan basah panjang dengan medan pacet saat lembap',
      },
      {
        id: 'selabintana-cileutik',
        name: 'Pos Cileutik',
        elevationMeters: 2380,
        distanceKm: 5.5,
        minutesFromPrev: 120,
        note: 'Aliran sungai musiman tersedia saat hujan',
        hasWaterSource: true,
      },
      {
        id: 'selabintana-tunggul',
        name: 'Tunggul Ki Hadji',
        elevationMeters: 2612,
        distanceKm: 6.7,
        minutesFromPrev: 75,
        note: 'Punggungan menanjak sebelum Gunung Gumuruh',
        isSteep: true,
      },
      {
        id: 'selabintana-simpang-gumuruh',
        name: 'Simpang Gumuruh',
        elevationMeters: 2725,
        distanceKm: 7.6,
        minutesFromPrev: 60,
        note: 'Dekat Puncak Gunung Gumuruh & Goa bekas perang',
      },
      {
        id: 'selabintana-suryakencana-barat',
        name: 'Alun-alun Barat Suryakencana',
        elevationMeters: 2750,
        distanceKm: 8.6,
        minutesFromPrev: 45,
        note: 'Area camp luas dengan mata air bersih',
        hasWaterSource: true,
      },
      {
        id: 'selabintana-puncak-gede',
        name: 'Puncak Gunung Gede',
        elevationMeters: 2962,
        distanceKm: 9.6,
        minutesFromPrev: 75,
        note: 'Pendakian berbatu menuju puncak',
        isSteep: true,
      },
    ],
  },
];

export function formatMinutesToDuration(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins} mnt`;
  if (mins === 0) return `${hours} jam`;
  return `${hours} jam ${mins} mnt`;
}

export function addMinutesToTimeString(timeStr: string, addMinutes: number): string {
  const [hStr, mStr] = (timeStr || '07:00').split(':');
  const h = Number.parseInt(hStr, 10);
  const m = Number.parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return '--:--';
  const total = ((h * 60 + m + Math.round(addMinutes)) % 1440 + 1440) % 1440;
  const outH = Math.floor(total / 60)
    .toString()
    .padStart(2, '0');
  const outM = (total % 60).toString().padStart(2, '0');
  return `${outH}:${outM}`;
}
