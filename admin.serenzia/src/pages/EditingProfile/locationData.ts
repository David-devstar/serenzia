export interface CountryPrefixOption {
  code: string;
  country: string;
  iso: string;
}

export const COUNTRY_PREFIXES: CountryPrefixOption[] = [
  { code: '+57', country: 'Colombia', iso: 'CO' },
  { code: '+34', country: 'España', iso: 'ES' },
  { code: '+52', country: 'México', iso: 'MX' },
  { code: '+1', country: 'Estados Unidos / Canadá', iso: 'US' },
  { code: '+54', country: 'Argentina', iso: 'AR' },
  { code: '+56', country: 'Chile', iso: 'CL' },
  { code: '+51', country: 'Perú', iso: 'PE' },
  { code: '+593', country: 'Ecuador', iso: 'EC' },
  { code: '+58', country: 'Venezuela', iso: 'VE' },
  { code: '+507', country: 'Panamá', iso: 'PA' },
  { code: '+506', country: 'Costa Rica', iso: 'CR' },
  { code: '+55', country: 'Brasil', iso: 'BR' },
  { code: '+591', country: 'Bolivia', iso: 'BO' },
  { code: '+595', country: 'Paraguay', iso: 'PY' },
  { code: '+598', country: 'Uruguay', iso: 'UY' },
  { code: '+502', country: 'Guatemala', iso: 'GT' },
  { code: '+503', country: 'El Salvador', iso: 'SV' },
  { code: '+504', country: 'Honduras', iso: 'HN' },
  { code: '+505', country: 'Nicaragua', iso: 'NI' },
  { code: '+33', country: 'Francia', iso: 'FR' },
  { code: '+44', country: 'Reino Unido', iso: 'GB' },
  { code: '+49', country: 'Alemania', iso: 'DE' },
  { code: '+39', country: 'Italia', iso: 'IT' },
  { code: '+351', country: 'Portugal', iso: 'PT' }
];

export const CITY_COUNTRY_CATALOG: string[] = [
  // Colombia
  'Bogotá, Colombia',
  'Medellín, Colombia',
  'Cali, Colombia',
  'Barranquilla, Colombia',
  'Cartagena, Colombia',
  'Bucaramanga, Colombia',
  'Pereira, Colombia',
  'Manizales, Colombia',
  'Santa Marta, Colombia',
  'Cúcuta, Colombia',
  'Ibagué, Colombia',
  'Villavicencio, Colombia',
  'Pasto, Colombia',
  'Montería, Colombia',
  'Neiva, Colombia',
  'Armenia, Colombia',
  'Popayán, Colombia',
  'Sincelejo, Colombia',
  'Valledupar, Colombia',
  'Tunja, Colombia',
  'Envigado, Colombia',
  'Itagüí, Colombia',
  'Sabaneta, Colombia',
  'Bello, Colombia',
  'Rionegro, Colombia',
  'Chía, Colombia',
  'Cajicá, Colombia',
  'Zipaquirá, Colombia',
  'Soacha, Colombia',
  'Palmira, Colombia',
  'Dosquebradas, Colombia',
  'Floridablanca, Colombia',
  'Girón, Colombia',
  'Piedecuesta, Colombia',
  'Barrancabermeja, Colombia',
  'Yopal, Colombia',
  'Florencia, Colombia',
  'Riohacha, Colombia',
  'Quibdó, Colombia',
  'Sogamoso, Colombia',
  'Duitama, Colombia',
  'Fusagasugá, Colombia',
  'Girardot, Colombia',
  'Tuluá, Colombia',
  'Buga, Colombia',
  'Buenaventura, Colombia',
  'Apartadó, Colombia',
  'Ipiales, Colombia',
  // España & Europa
  'Madrid, España',
  'Barcelona, España',
  'Valencia, España',
  'Sevilla, España',
  'Málaga, España',
  'Bilbao, España',
  'Zaragoza, España',
  'París, Francia',
  'Londres, Reino Unido',
  'Berlín, Alemania',
  'Múnich, Alemania',
  'Roma, Italia',
  'Milán, Italia',
  'Lisboa, Portugal',
  'Oporto, Portugal',
  'Ámsterdam, Países Bajos',
  // Latinoamérica
  'Ciudad de México, México',
  'Guadalajara, México',
  'Monterrey, México',
  'Cancún, México',
  'Puebla, México',
  'Querétaro, México',
  'Buenos Aires, Argentina',
  'Córdoba, Argentina',
  'Rosario, Argentina',
  'Mendoza, Argentina',
  'Santiago, Chile',
  'Valparaíso, Chile',
  'Viña del Mar, Chile',
  'Lima, Perú',
  'Arequipa, Perú',
  'Cusco, Perú',
  'Quito, Ecuador',
  'Guayaquil, Ecuador',
  'Cuenca, Ecuador',
  'Caracas, Venezuela',
  'Valencia, Venezuela',
  'Maracaibo, Venezuela',
  'Ciudad de Panamá, Panamá',
  'San José, Costa Rica',
  'San Salvador, El Salvador',
  'Ciudad de Guatemala, Guatemala',
  'Tegucigalpa, Honduras',
  'Managua, Nicaragua',
  'Santo Domingo, República Dominicana',
  'La Paz, Bolivia',
  'Santa Cruz de la Sierra, Bolivia',
  'Asunción, Paraguay',
  'Montevideo, Uruguay',
  'São Paulo, Brasil',
  'Río de Janeiro, Brasil',
  // Norteamérica
  'Miami, Estados Unidos',
  'Nueva York, Estados Unidos',
  'Los Ángeles, Estados Unidos',
  'Orlando, Estados Unidos',
  'Houston, Estados Unidos',
  'Chicago, Estados Unidos',
  'Toronto, Canadá',
  'Vancouver, Canadá',
  'Montreal, Canadá'
];

export const normalizeSearchText = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const filterLocalCities = (query: string, limit = 8): string[] => {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return CITY_COUNTRY_CATALOG.slice(0, limit);

  const startsWith: string[] = [];
  const contains: string[] = [];

  for (const entry of CITY_COUNTRY_CATALOG) {
    const normEntry = normalizeSearchText(entry);
    if (normEntry.startsWith(normalizedQuery)) {
      startsWith.push(entry);
    } else if (normEntry.includes(normalizedQuery)) {
      contains.push(entry);
    }
  }

  return [...startsWith, ...contains].slice(0, limit);
};

export const searchCitiesOnline = async (
  query: string,
  signal?: AbortSignal
): Promise<string[]> => {
  const trimmed = query.trim();
  if (trimmed.length < 3) return [];

  const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&featuretype=settlement&limit=6&accept-language=es&q=${encodeURIComponent(
    trimmed
  )}`;

  const response = await fetch(url, {
    signal,
    headers: {
      Accept: 'application/json'
    }
  });

  if (!response.ok) return [];
  const items = await response.json();
  if (!Array.isArray(items)) return [];

  const results: string[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    const addr = item?.address || {};
    const city =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.municipality ||
      addr.state_district ||
      item?.name;
    const country = addr.country;
    if (city && country) {
      const label = `${city}, ${country}`;
      const key = normalizeSearchText(label);
      if (!seen.has(key)) {
        seen.add(key);
        results.push(label);
      }
    }
  }

  return results;
};

export const parsePhoneParts = (
  rawPhone?: string | null
): { prefix: string; number: string } => {
  if (!rawPhone || !rawPhone.trim()) {
    return { prefix: '+57', number: '' };
  }

  const trimmed = rawPhone.trim();
  const sortedPrefixes = [...COUNTRY_PREFIXES].sort(
    (a, b) => b.code.length - a.code.length
  );

  for (const option of sortedPrefixes) {
    if (trimmed.startsWith(option.code)) {
      const rest = trimmed.slice(option.code.length).trim();
      return { prefix: option.code, number: rest };
    }
  }

  const genericMatch = /^(\+\d{1,4})\s*(.*)$/.exec(trimmed);
  if (genericMatch) {
    return {
      prefix: genericMatch[1],
      number: genericMatch[2].trim()
    };
  }

  return { prefix: '+57', number: trimmed };
};

export const combinePhoneParts = (prefix: string, number: string): string => {
  const cleanNumber = number.trim();
  if (!cleanNumber) return '';
  return `${prefix} ${cleanNumber}`;
};

export const formatDisplayDate = (isoDate?: string | null): string => {
  if (!isoDate || !isoDate.trim()) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
};
