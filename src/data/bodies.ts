export interface Body {
  id: string;
  name: string;
  type: string;
  /** базовый цвет, светлый блик, глубокая тень */
  color: string;
  light: string;
  dark: string;
  /** км */
  diameter: number;
  /** млн км (среднее) */
  distanceMkm: string;
  au: string;
  periodDays: number;
  periodLabel: string;
  rotationLabel: string;
  moons: number;
  tempLabel: string;
  fact: string;
  /** мировые координаты орбиты в модели (px) */
  orbitR: number;
  /** визуальный радиус планеты в модели (px) */
  radius: number;
  startAngle: number;
  bands?: boolean;
  rings?: boolean;
  hasMoon?: boolean;
}

export const SUN = {
  id: "sun",
  name: "Солнце",
  type: "Жёлтый карлик · спектр G2V",
  color: "#ffab3f",
  light: "#fff3d6",
  dark: "#f57f17",
  diameter: 1392700,
  distanceMkm: "0",
  au: "0",
  tempLabel: "5 505 °C (поверхность)",
  fact: "Свет от Солнца долетает до Земли за 8 минут 20 секунд, а до Нептуна — за 4,5 часа.",
  massShare: "99,86 % массы всей системы",
  age: "≈ 4,6 млрд лет",
  coreTemp: "≈ 15 000 000 °C",
};

export const SUN_RADIUS = 26;
export const BASE_DAYS_PER_SEC = 30;

export const BODIES: Body[] = [
  {
    id: "mercury",
    name: "Меркурий",
    type: "Планета земной группы",
    color: "#a89484",
    light: "#d8c8b6",
    dark: "#5f5348",
    diameter: 4879,
    distanceMkm: "57,9",
    au: "0,39",
    periodDays: 88,
    periodLabel: "88 земных суток",
    rotationLabel: "58,6 земных суток",
    moons: 0,
    tempLabel: "от −180 до +430 °C",
    fact: "Сутки на Меркурии (от восхода до восхода) длятся 176 земных суток — вдвое дольше его года.",
    orbitR: 60,
    radius: 4,
    startAngle: 0.9,
  },
  {
    id: "venus",
    name: "Венера",
    type: "Планета земной группы",
    color: "#e5bd82",
    light: "#f7e3b8",
    dark: "#96703c",
    diameter: 12104,
    distanceMkm: "108,2",
    au: "0,72",
    periodDays: 224.7,
    periodLabel: "224,7 земных суток",
    rotationLabel: "243 суток (в обратную сторону)",
    moons: 0,
    tempLabel: "+464 °C (средняя)",
    fact: "Венера вращается в обратную сторону: Солнце там восходит на западе, а день длится дольше года.",
    orbitR: 86,
    radius: 6.4,
    startAngle: 2.4,
  },
  {
    id: "earth",
    name: "Земля",
    type: "Планета земной группы",
    color: "#4f97e8",
    light: "#a8d4ff",
    dark: "#1d4c8f",
    diameter: 12756,
    distanceMkm: "149,6",
    au: "1,00",
    periodDays: 365.25,
    periodLabel: "365,25 суток (1 год)",
    rotationLabel: "23,9 часа",
    moons: 1,
    tempLabel: "+15 °C (средняя)",
    fact: "Земля — единственное известное место во Вселенной, где есть жизнь и жидкая вода на поверхности.",
    orbitR: 112,
    radius: 6.8,
    startAngle: 4.2,
    hasMoon: true,
  },
  {
    id: "mars",
    name: "Марс",
    type: "Планета земной группы",
    color: "#d96a43",
    light: "#f2a377",
    dark: "#8a3a1f",
    diameter: 6792,
    distanceMkm: "227,9",
    au: "1,52",
    periodDays: 687,
    periodLabel: "687 земных суток (1,9 года)",
    rotationLabel: "24,6 часа",
    moons: 2,
    tempLabel: "−63 °C (средняя)",
    fact: "На Марсе находится вулкан Олимп — самая высокая гора Солнечной системы: 21 км, в 2,5 раза выше Эвереста.",
    orbitR: 136,
    radius: 5.2,
    startAngle: 5.6,
  },
  {
    id: "jupiter",
    name: "Юпитер",
    type: "Газовый гигант",
    color: "#d5a06a",
    light: "#f0d0a4",
    dark: "#8a5c33",
    diameter: 142984,
    distanceMkm: "778,5",
    au: "5,20",
    periodDays: 4333,
    periodLabel: "4 333 суток (11,9 года)",
    rotationLabel: "9,9 часа — самые быстрые сутки",
    moons: 95,
    tempLabel: "−108 °C (верх облаков)",
    fact: "Большое красное пятно — ураган размером с две Земли, который бушует в атмосфере Юпитера более 350 лет.",
    orbitR: 182,
    radius: 15,
    startAngle: 1.7,
    bands: true,
  },
  {
    id: "saturn",
    name: "Сатурн",
    type: "Газовый гигант",
    color: "#e2c48c",
    light: "#f7e6bd",
    dark: "#9a7b45",
    diameter: 120536,
    distanceMkm: "1 434",
    au: "9,58",
    periodDays: 10759,
    periodLabel: "10 759 суток (29,4 года)",
    rotationLabel: "10,7 часа",
    moons: 146,
    tempLabel: "−139 °C (средняя)",
    fact: "Кольца Сатурна шириной 280 000 км состоят из миллиардов ледяных частиц, но их толщина — всего десятки метров.",
    orbitR: 232,
    radius: 13,
    startAngle: 3.5,
    bands: true,
    rings: true,
  },
  {
    id: "uranus",
    name: "Уран",
    type: "Ледяной гигант",
    color: "#8fd3da",
    light: "#cdf1f4",
    dark: "#458a96",
    diameter: 51118,
    distanceMkm: "2 871",
    au: "19,20",
    periodDays: 30687,
    periodLabel: "30 687 суток (84 года)",
    rotationLabel: "17,2 часа (в обратную сторону)",
    moons: 28,
    tempLabel: "−197 °C (средняя)",
    fact: "Уран вращается «лёжа на боку»: его ось наклонена на 98°, поэтому полюса по 42 года смотрят на Солнце.",
    orbitR: 282,
    radius: 9.6,
    startAngle: 5.0,
  },
  {
    id: "neptune",
    name: "Нептун",
    type: "Ледяной гигант",
    color: "#5b78e6",
    light: "#a5b9ff",
    dark: "#2a3c94",
    diameter: 49528,
    distanceMkm: "4 495",
    au: "30,05",
    periodDays: 60190,
    periodLabel: "60 190 суток (164,8 года)",
    rotationLabel: "16,1 часа",
    moons: 16,
    tempLabel: "−201 °C (средняя)",
    fact: "На Нептуне зафиксированы самые быстрые ветры в Солнечной системе — до 2 100 км/ч, вдвое быстрее звука.",
    orbitR: 330,
    radius: 9.2,
    startAngle: 0.3,
  },
];

export const MAX_ORBIT = 330;

export function bodyPos(b: Body, days: number) {
  const a = b.startAngle + (Math.PI * 2 * days) / b.periodDays;
  return { x: Math.cos(a) * b.orbitR, y: -Math.sin(a) * b.orbitR };
}

export const fmtInt = (n: number) => Math.round(n).toLocaleString("ru-RU");
