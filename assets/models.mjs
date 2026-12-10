// The original priority levels, risk weights, and donor compatibility table
// are retained as teaching assumptions for these synthetic scenarios.
export const serviceMinutes = { 1: 30, 2: 25, 3: 20, 4: 12, 5: 8 };
export const emergencyCases = [
  { level: 2, scenario: 'صعوبة تنفّس', arrival: 0 },
  { level: 3, scenario: 'ألم بطن', arrival: 2 },
  { level: 4, scenario: 'التواء كاحل', arrival: 3 },
  { level: 3, scenario: 'حرارة وقيء', arrival: 5 },
  { level: 5, scenario: 'سعال خفيف', arrival: 6 },
  { level: 2, scenario: 'ألم صدر', arrival: 7 },
  { level: 4, scenario: 'جرح صغير', arrival: 8 },
  { level: 3, scenario: 'صداع', arrival: 9 },
];

export function estimateQueue(cases, staff) {
  const lanes = Array.from({ length: staff }, () => 0);
  return [...cases].sort((a, b) => a.level - b.level || a.arrival - b.arrival).map(patient => {
    const freeAt = Math.min(...lanes);
    const lane = lanes.indexOf(freeAt);
    lanes[lane] += serviceMinutes[patient.level];
    return { ...patient, wait: patient.level === 1 ? 0 : freeAt };
  });
}

export const weights = [
  { key: 'lead', label: 'المدة منذ الحجز', value: 1.6 },
  { key: 'absences', label: 'الغياب السابق', value: 0.9 },
  { key: 'first', label: 'الزيارة الأولى', value: 0.6 },
  { key: 'noReminder', label: 'غياب التذكير', value: 0.8 },
];

function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}

export function demoAppointments() {
  const next = rng(11);
  return Array.from({ length: 24 }, (_, index) => ({
    id: index + 1,
    time: `${String(8 + Math.floor(index / 2)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`,
    lead: 1 + Math.floor(next() * 30),
    absences: next() < 0.7 ? 0 : 1 + Math.floor(next() * 3),
    first: next() < 0.3,
    hadReminder: next() < 0.6,
  }));
}

export function rankAppointments(appointments, values) {
  return appointments.map(appointment => {
    const features = {
      lead: appointment.lead / 30,
      absences: appointment.absences,
      first: Number(appointment.first),
      noReminder: Number(!appointment.hadReminder),
    };
    const contributions = weights.map(({ key, label }) => ({
      label, score: features[key] * values[key],
    })).filter(item => item.score > 0).sort((a, b) => b.score - a.score);
    const score = contributions.reduce((total, item) => total + item.score, -3.2);
    return { ...appointment, contributions, risk: 1 / (1 + Math.exp(-score)) };
  }).sort((a, b) => b.risk - a.risk);
}

export const bloodTypes = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
export const areas = ['دبي', 'الشارقة', 'أبوظبي', 'عجمان'];
const compatibleRedCells = {
  'O-': ['O-'], 'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'], 'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'], 'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'], 'AB+': bloodTypes,
};

const initialDonors = [
  ['A+', 0, 3, 120, true], ['O-', 0, 2, 161, true], ['A+', 0, 5, 66, true],
  ['A+', 0, 4, 145, false], ['A-', 0, 8, 155, true], ['O+', 1, 7, 95, true],
  ['AB-', 2, 8, 105, true], ['O-', 3, 6, 136, true],
];

export function demoDonors() {
  const next = rng(5);
  const generated = Array.from({ length: 24 }, () => [
    bloodTypes[Math.floor(next() * 8)], Math.floor(next() * 4),
    2 + Math.floor(next() * 38), 20 + Math.floor(next() * 180), next() > 0.25,
  ]);
  return [...initialDonors, ...generated].map(([type, area, km, days, available], index) => ({
    id: index + 1, type, area: areas[area], km, days, available,
  }));
}

export function matchDonors(donors, { type, area, minimumDays, radius, allowCompatible }) {
  const types = allowCompatible ? compatibleRedCells[type] : [type];
  return donors.filter(donor => donor.available && donor.days >= minimumDays && donor.km <= radius
    && (!area || donor.area === area) && types.includes(donor.type))
    .sort((a, b) => Number(b.type === type) - Number(a.type === type) || a.km - b.km);
}

export function compareRange(value, low, high) {
  if (![value, low, high].every(Number.isFinite) || low > high) return 'invalid';
  if (value < low) return 'low';
  return value > high ? 'high' : 'in';
}

export const demoDoses = [
  { id: 'morning', name: 'دواء تجريبي أ', time: 8 * 60 },
  { id: 'midday', name: 'دواء تجريبي ب', time: 9 * 60 },
  { id: 'evening', name: 'دواء تجريبي أ', time: 20 * 60 },
];

export function doseStatus(dose, minutes, taken) {
  if (taken) return 'taken';
  if (minutes >= dose.time + 60) return 'missed';
  if (minutes >= dose.time) return 'due';
  return 'soon';
}

export function formatTime(minutes) {
  const local = minutes % 1440;
  return `${String(Math.floor(local / 60)).padStart(2, '0')}:${String(local % 60).padStart(2, '0')}`;
}
