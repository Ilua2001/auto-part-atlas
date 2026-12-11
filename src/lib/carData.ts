export interface BrandDef {
  name: string;
  models: string[];
  aliases?: string[];
}

export const CAR_BRANDS: BrandDef[] = [
  { name: 'Audi', models: ['A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'Q3', 'Q5', 'Q7', 'Q8', 'e-tron'] },
  { name: 'BMW', models: ['3 Series', '4 Series', '5 Series', '7 Series', 'X1', 'X3', 'X4', 'X5', 'X6', 'X7', 'M3', 'M5'] },
  { name: 'Mercedes-Benz', aliases: ['мерседес', 'mercedes'], models: ['A-Class', 'C-Class', 'E-Class', 'S-Class', 'GLA', 'GLC', 'GLE', 'GLS', 'G-Class', 'V-Class', 'EQC'] },
  { name: 'Porsche', models: ['911', 'Cayenne', 'Macan', 'Panamera', 'Taycan'] },
  { name: 'Volkswagen', aliases: ['vw', 'фольксваген'], models: ['Polo', 'Golf', 'Passat', 'Tiguan', 'Touareg', 'Teramont', 'Arteon', 'Jetta'] },
  { name: 'Skoda', models: ['Octavia', 'Superb', 'Kodiaq', 'Karoq', 'Kamiq', 'Rapid'] },
  { name: 'Volvo', models: ['XC40', 'XC60', 'XC90', 'S60', 'S90', 'V60', 'V90'] },
  { name: 'Land Rover', models: ['Defender', 'Discovery', 'Range Rover', 'Range Rover Sport', 'Evoque', 'Velar'] },
  { name: 'Jaguar', models: ['F-Pace', 'E-Pace', 'I-Pace', 'XE', 'XF'] },
  { name: 'Lexus', models: ['ES', 'GS', 'IS', 'LS', 'LX', 'NX', 'RX', 'UX'] },
  { name: 'Toyota', models: ['Camry', 'Corolla', 'RAV4', 'Land Cruiser', 'Land Cruiser Prado', 'Highlander', 'Hilux', 'Supra', 'Alphard'] },
  { name: 'Nissan', models: ['Qashqai', 'X-Trail', 'Murano', 'Pathfinder', 'Juke', 'Teana', 'Patrol'] },
  { name: 'Mazda', models: ['Mazda 3', 'Mazda 6', 'CX-3', 'CX-30', 'CX-5', 'CX-9', 'MX-5'] },
  { name: 'Honda', models: ['Civic', 'Accord', 'CR-V', 'HR-V', 'Pilot'] },
  { name: 'Subaru', models: ['Forester', 'Outback', 'Impreza', 'XV', 'Legacy'] },
  { name: 'Hyundai', models: ['Solaris', 'Sonata', 'Elantra', 'Tucson', 'Santa Fe', 'Creta', 'Palisade'] },
  { name: 'Kia', models: ['Rio', 'Cerato', 'K5', 'Sportage', 'Sorento', 'Seltos', 'Stinger', 'Carnival'] },
  { name: 'Genesis', models: ['G70', 'G80', 'G90', 'GV60', 'GV70', 'GV80'] },
  { name: 'Ford', models: ['Focus', 'Mondeo', 'Explorer', 'Kuga', 'Mustang', 'Ranger', 'F-150'] },
  { name: 'Chevrolet', models: ['Camaro', 'Tahoe', 'Silverado', 'Trailblazer', 'Niva'] },
  { name: 'Cadillac', models: ['CT4', 'CT5', 'XT4', 'XT5', 'XT6', 'Escalade'] },
  { name: 'Dodge', models: ['Charger', 'Challenger', 'Durango', 'RAM'] },
  { name: 'Jeep', models: ['Wrangler', 'Grand Cherokee', 'Cherokee', 'Compass', 'Renegade'] },
  { name: 'Tesla', models: ['Model 3', 'Model S', 'Model X', 'Model Y', 'Cybertruck'] },
  { name: 'Zeekr', models: ['001', '007', '009', 'X', '7', '7X'] },
  { name: 'Li Auto', aliases: ['lixiang', 'лисян', 'лисиан', 'ли авто'], models: ['L9', 'L7', 'L8', 'L6', 'MEGA', 'i8'] },
  { name: 'Geely', models: ['Monjaro', 'Coolray', 'Tugella', 'Atlas', 'Atlas Pro', 'Okavango', 'Emgrand'] },
  { name: 'Voyah', models: ['Free', 'Dreamer', 'Courage', 'Passion'] },
  { name: 'BYD', models: ['Han', 'Tang', 'Song', 'Seal', 'Atto 3', 'Yuan Plus', 'Seal U', 'Song Plus'] },
  { name: 'Chery', models: ['Tiggo 4', 'Tiggo 7', 'Tiggo 8', 'Tiggo 9', 'Arrizo'] },
  { name: 'Exeed', models: ['TXL', 'LX', 'RX', 'VX', 'Yaoguang'] },
  { name: 'Omoda', models: ['C5', 'S5'] },
  { name: 'Tank', models: ['300', '500', '700'] },
  { name: 'Haval', models: ['Jolion', 'F7', 'F7x', 'Dargo', 'H3', 'H9'] },
  { name: 'Hongqi', models: ['H5', 'H9', 'HS5', 'HS7'] },
  { name: 'Belgee', models: ['X50', 'X70'] },
  { name: 'Avatr', models: ['11', '12'] },
  { name: 'Xiaomi', models: ['SU7', 'YU7'] },
  { name: 'Polestar', models: ['2', '3', '4'] },
  { name: 'Mitsubishi', models: ['Outlander', 'Pajero', 'Pajero Sport', 'ASX', 'Lancer', 'Eclipse Cross'] },
  { name: 'Infiniti', models: ['Q50', 'Q60', 'QX50', 'QX60', 'QX80'] },
  { name: 'Renault', models: ['Duster', 'Logan', 'Kaptur', 'Arkana', 'Megane'] },
  { name: 'Peugeot', models: ['208', '308', '408', '2008', '3008', '5008'] },
  { name: 'Citroen', models: ['C3', 'C4', 'C5 Aircross', 'C4 Cactus'] },
  { name: 'Opel', models: ['Astra', 'Insignia', 'Mokka', 'Crossland', 'Grandland'] },
];

const YEAR_LIMIT = 1995;
const YEAR_TODAY = 2026;
const YEAR_FRESH_FROM = 2020;

export const FRESH_YEARS: number[] = Array.from(
  { length: YEAR_TODAY - YEAR_FRESH_FROM + 1 },
  (_, i) => YEAR_TODAY - i,
);

export const OLDER_YEARS: number[] = Array.from(
  { length: YEAR_FRESH_FROM - 1 - YEAR_LIMIT + 1 },
  (_, i) => YEAR_FRESH_FROM - 1 - i,
);

/** Популярные марки — показываются первыми, в этом порядке. */
export const POPULAR_BRANDS = [
  'BMW', 'Mercedes-Benz', 'Audi', 'Porsche', 'Volkswagen', 'Skoda', 'Volvo', 'Land Rover',
  'Lexus', 'Toyota', 'Mazda', 'Honda', 'Hyundai', 'Kia', 'Genesis', 'Ford', 'Tesla', 'Zeekr',
  'Li Auto', 'Geely', 'Belgee', 'Voyah', 'BYD', 'Chery', 'Exeed', 'Tank', 'Haval', 'Hongqi',
  'Avatr', 'Xiaomi',
];

export const ORDERED_BRANDS: BrandDef[] = [
  ...POPULAR_BRANDS.map((n) => CAR_BRANDS.find((b) => b.name === n)).filter(
    (b): b is BrandDef => Boolean(b),
  ),
  ...CAR_BRANDS.filter((b) => !POPULAR_BRANDS.includes(b.name)).sort((a, b) =>
    a.name.localeCompare(b.name),
  ),
];

export function brandMatches(b: BrandDef, q: string): boolean {
  if (!q) return true;
  return (
    b.name.toLowerCase().includes(q) || (b.aliases ?? []).some((a) => a.includes(q))
  );
}

export function formatCar(brand: string, model?: string, year?: string): string {
  return [[brand, model].filter(Boolean).join(' '), year].filter(Boolean).join(' • ');
}
