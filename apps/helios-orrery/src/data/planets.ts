export interface Body {
  id: string;
  name: string;
  kind: string;
  color: string;
  colorLight: string;
  colorDark: string;
  accent: string;
  diameterKm: number;
  distanceMkm: number;
  distanceAU: number;
  orbitalPeriodDays: number;
  dayLengthHours: number;
  retrograde?: boolean;
  moons: number | string;
  meanTempC: string;
  orbitRadius: number; // svg units (sun at 500,500 in a 1000 box)
  sizeRadius: number; // visual radius, svg units
  startAngle: number;
  fact: string;
  ring?: { rx: number; ry: number; tilt: number; color: string };
  moon?: { radius: number; size: number; periodDays: number };
}

export const SUN: Body = {
  id: "sun",
  name: "The Sun",
  kind: "G-type main-sequence star",
  color: "#ff9b2f",
  colorLight: "#fff3c4",
  colorDark: "#e85d04",
  accent: "#f2b83c",
  diameterKm: 1392700,
  distanceMkm: 0,
  distanceAU: 0,
  orbitalPeriodDays: 0,
  dayLengthHours: 609.1,
  moons: "8 planets",
  meanTempC: "5,505",
  orbitRadius: 0,
  sizeRadius: 34,
  startAngle: 0,
  fact: "The Sun holds 99.86% of all mass in the solar system — every planet, comet and asteroid orbits in its grip.",
};

export const PLANETS: Body[] = [
  {
    id: "mercury",
    name: "Mercury",
    kind: "Terrestrial planet",
    color: "#a8907c",
    colorLight: "#d8c4ae",
    colorDark: "#5c4a3c",
    accent: "#c9b29b",
    diameterKm: 4879,
    distanceMkm: 57.9,
    distanceAU: 0.39,
    orbitalPeriodDays: 88,
    dayLengthHours: 1407.6,
    moons: 0,
    meanTempC: "167",
    orbitRadius: 82,
    sizeRadius: 4.6,
    startAngle: 0.9,
    fact: "A year on Mercury lasts just 88 days — but one full day–night cycle there takes 176 Earth days.",
  },
  {
    id: "venus",
    name: "Venus",
    kind: "Terrestrial planet",
    color: "#d9a441",
    colorLight: "#f5d78e",
    colorDark: "#8a5a1e",
    accent: "#e8c46b",
    diameterKm: 12104,
    distanceMkm: 108.2,
    distanceAU: 0.72,
    orbitalPeriodDays: 224.7,
    dayLengthHours: 5832.5,
    retrograde: true,
    moons: 0,
    meanTempC: "464",
    orbitRadius: 124,
    sizeRadius: 7.4,
    startAngle: 2.6,
    fact: "Venus spins backwards, so its Sun rises in the west — and one Venusian day outlasts its entire year.",
  },
  {
    id: "earth",
    name: "Earth",
    kind: "Terrestrial planet",
    color: "#3f7fd4",
    colorLight: "#8ec5f2",
    colorDark: "#1c3d78",
    accent: "#5b9be6",
    diameterKm: 12742,
    distanceMkm: 149.6,
    distanceAU: 1.0,
    orbitalPeriodDays: 365.2,
    dayLengthHours: 23.9,
    moons: 1,
    meanTempC: "15",
    orbitRadius: 168,
    sizeRadius: 7.9,
    startAngle: 4.4,
    moon: { radius: 15, size: 2.2, periodDays: 27.3 },
    fact: "The only world known to host life. Liquid-water oceans cover 71% of its surface.",
  },
  {
    id: "mars",
    name: "Mars",
    kind: "Terrestrial planet",
    color: "#c1552e",
    colorLight: "#e88a5d",
    colorDark: "#6e2a12",
    accent: "#e06b3d",
    diameterKm: 6779,
    distanceMkm: 227.9,
    distanceAU: 1.52,
    orbitalPeriodDays: 687,
    dayLengthHours: 24.6,
    moons: 2,
    meanTempC: "-65",
    orbitRadius: 214,
    sizeRadius: 5.8,
    startAngle: 5.6,
    fact: "Mars hosts Olympus Mons — a volcano three times the height of Everest and the tallest known in the solar system.",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    kind: "Gas giant",
    color: "#c8925a",
    colorLight: "#ecc99a",
    colorDark: "#7a4f26",
    accent: "#dca96b",
    diameterKm: 139820,
    distanceMkm: 778.5,
    distanceAU: 5.2,
    orbitalPeriodDays: 4333,
    dayLengthHours: 9.9,
    moons: 95,
    meanTempC: "-110",
    orbitRadius: 288,
    sizeRadius: 19,
    startAngle: 1.7,
    fact: "The Great Red Spot is a storm wider than Earth that has been raging for at least 190 years.",
  },
  {
    id: "saturn",
    name: "Saturn",
    kind: "Gas giant",
    color: "#d8bb7d",
    colorLight: "#f2e0ae",
    colorDark: "#8a6f3c",
    accent: "#e5cd93",
    diameterKm: 116460,
    distanceMkm: 1433.5,
    distanceAU: 9.58,
    orbitalPeriodDays: 10759,
    dayLengthHours: 10.7,
    moons: 146,
    meanTempC: "-140",
    orbitRadius: 358,
    sizeRadius: 16,
    startAngle: 3.7,
    ring: { rx: 31, ry: 9.5, tilt: -18, color: "#d9c08a" },
    fact: "Saturn is so light for its size that it would float — its mean density is lower than water's.",
  },
  {
    id: "uranus",
    name: "Uranus",
    kind: "Ice giant",
    color: "#7fc6cb",
    colorLight: "#bde8ea",
    colorDark: "#3c7d84",
    accent: "#93d6da",
    diameterKm: 50724,
    distanceMkm: 2872.5,
    distanceAU: 19.2,
    orbitalPeriodDays: 30687,
    dayLengthHours: 17.2,
    retrograde: true,
    moons: 28,
    meanTempC: "-195",
    orbitRadius: 424,
    sizeRadius: 11,
    startAngle: 5.1,
    ring: { rx: 20, ry: 5.5, tilt: 78, color: "#a8dfe2" },
    fact: "Uranus rolls around the Sun on its side — its axis is tilted a dramatic 98 degrees.",
  },
  {
    id: "neptune",
    name: "Neptune",
    kind: "Ice giant",
    color: "#4059c4",
    colorLight: "#8fa2ec",
    colorDark: "#1d2a6e",
    accent: "#6b82e0",
    diameterKm: 49244,
    distanceMkm: 4495.1,
    distanceAU: 30.05,
    orbitalPeriodDays: 60190,
    dayLengthHours: 16.1,
    moons: 16,
    meanTempC: "-200",
    orbitRadius: 480,
    sizeRadius: 10.4,
    startAngle: 0.2,
    fact: "Neptune's supersonic winds top 2,000 km/h — the fastest measured anywhere in the solar system.",
  },
];

export const SPEEDS = [0.5, 1, 2, 5, 10, 50];
export const BASE_DAYS_PER_SECOND = 5; // at 1× speed

export function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

export function formatSimTime(days: number): string {
  const years = Math.floor(days / 365.25);
  const d = Math.floor(days % 365.25);
  return `Y${String(years).padStart(2, "0")} · D${String(d).padStart(3, "0")}`;
}
