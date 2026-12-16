/**
 * Game 3 — אבודים בחלל (lostInSpace)
 * Original space icon catalog: 44 distinct, stable-id items with Hebrew labels.
 */

export const SPACE_ICON_KINDS = [
  'rocket',
  'moon',
  'ringed-planet',
  'satellite',
  'robot',
  'comet',
  'star',
  'astronaut-helmet',
  'ufo',
  'telescope',
  'meteor',
  'galaxy',
  'shuttle',
  'alien',
  'sun',
  'earth',
  'crystal',
  'battery',
  'compass',
  'nebula',
  'black-hole-orb',
  'rover',
  'radar',
  'wrench',
  'solar-panel',
  'flask',
  'asteroid',
  'constellation',
  'dome',
  'capsule',
  'jetpack',
  'flag',
  'crown-star',
  'prism',
  'ring-station',
  'probe',
  'laser-beacon',
  'cryo-pod',
  'orbiter',
  'crescent',
  'nova',
  'pulsar',
  'docking-port',
  'star-map',
] as const;

export type SpaceIconKind = (typeof SPACE_ICON_KINDS)[number];

export interface SpaceItem {
  id: string;
  label: string;
  primary: string;
  accent: string;
  kind: SpaceIconKind;
  variant: number;
}

export const SPACE_ITEMS: readonly SpaceItem[] = [
  { id: 'rocket', label: 'טיל', primary: '#F2F5FF', accent: '#FF6B4A', kind: 'rocket', variant: 0 },
  { id: 'moon', label: 'ירח', primary: '#FFE58F', accent: '#D9A93A', kind: 'moon', variant: 0 },
  {
    id: 'ringed-planet',
    label: 'שבתאי',
    primary: '#FF9F5A',
    accent: '#FFE08A',
    kind: 'ringed-planet',
    variant: 0,
  },
  {
    id: 'satellite',
    label: 'לוויין',
    primary: '#B9C6FF',
    accent: '#6C8CFF',
    kind: 'satellite',
    variant: 0,
  },
  { id: 'robot', label: 'רובוט', primary: '#9BE7FF', accent: '#FF7AA8', kind: 'robot', variant: 0 },
  { id: 'comet', label: 'שביט', primary: '#8BE9FF', accent: '#FFD166', kind: 'comet', variant: 0 },
  { id: 'star', label: 'כוכב', primary: '#FFD84D', accent: '#FF9F1C', kind: 'star', variant: 0 },
  {
    id: 'astronaut-helmet',
    label: 'קסדת אסטרונאוט',
    primary: '#F4F6FF',
    accent: '#52B8FF',
    kind: 'astronaut-helmet',
    variant: 0,
  },
  { id: 'ufo', label: 'עב״ם', primary: '#7CE0B8', accent: '#B7FF8A', kind: 'ufo', variant: 0 },
  {
    id: 'telescope',
    label: 'טלסקופ',
    primary: '#C7B8FF',
    accent: '#FFB94F',
    kind: 'telescope',
    variant: 0,
  },
  { id: 'meteor', label: 'מטאור', primary: '#D9A066', accent: '#FF8A5B', kind: 'meteor', variant: 0 },
  { id: 'galaxy', label: 'גלקסיה', primary: '#FF8AE2', accent: '#9B8CFF', kind: 'galaxy', variant: 0 },
  {
    id: 'shuttle',
    label: 'מעבורת חלל',
    primary: '#F5F7FF',
    accent: '#FF5C8A',
    kind: 'shuttle',
    variant: 0,
  },
  { id: 'alien', label: 'חוצן', primary: '#8BE28B', accent: '#D4FF6B', kind: 'alien', variant: 0 },
  { id: 'sun', label: 'שמש', primary: '#FFC83D', accent: '#FF8A3D', kind: 'sun', variant: 0 },
  { id: 'earth', label: 'כדור הארץ', primary: '#4FA8FF', accent: '#6BE28B', kind: 'earth', variant: 0 },
  { id: 'crystal', label: 'גביש', primary: '#7FE7FF', accent: '#C9A7FF', kind: 'crystal', variant: 0 },
  { id: 'battery', label: 'סוללה', primary: '#6CFFB0', accent: '#FFE066', kind: 'battery', variant: 0 },
  { id: 'compass', label: 'מצפן', primary: '#F2D16B', accent: '#FF6B6B', kind: 'compass', variant: 0 },
  { id: 'nebula', label: 'ערפילית', primary: '#B18CFF', accent: '#FF8AD8', kind: 'nebula', variant: 0 },
  {
    id: 'black-hole-orb',
    label: 'חור שחור',
    primary: '#FFB84D',
    accent: '#B48CFF',
    kind: 'black-hole-orb',
    variant: 0,
  },
  { id: 'rover', label: 'רובר', primary: '#E6ECFF', accent: '#FF9F43', kind: 'rover', variant: 0 },
  { id: 'radar', label: 'מכ״ם', primary: '#7CFFCB', accent: '#E8F7FF', kind: 'radar', variant: 0 },
  { id: 'wrench', label: 'מפתח ברגים', primary: '#C9D2EA', accent: '#FF8A5B', kind: 'wrench', variant: 0 },
  {
    id: 'solar-panel',
    label: 'פאנל סולארי',
    primary: '#3F6BFF',
    accent: '#8BE9FF',
    kind: 'solar-panel',
    variant: 0,
  },
  { id: 'flask', label: 'מבחנה', primary: '#E8F4FF', accent: '#6BE0A8', kind: 'flask', variant: 0 },
  { id: 'asteroid', label: 'אסטרואיד', primary: '#D8B48C', accent: '#8C6A4A', kind: 'asteroid', variant: 0 },
  {
    id: 'constellation',
    label: 'קבוצת כוכבים',
    primary: '#FFE58F',
    accent: '#8FC7FF',
    kind: 'constellation',
    variant: 0,
  },
  { id: 'dome', label: 'כיפת חלל', primary: '#F0F3FF', accent: '#FF9F43', kind: 'dome', variant: 0 },
  { id: 'capsule', label: 'קפסולה', primary: '#F4F6FF', accent: '#52C7FF', kind: 'capsule', variant: 0 },
  { id: 'jetpack', label: 'תרמיל רקטה', primary: '#FF8A5B', accent: '#FFE066', kind: 'jetpack', variant: 0 },
  { id: 'flag', label: 'דגל', primary: '#FF5C7A', accent: '#FFE066', kind: 'flag', variant: 0 },
  {
    id: 'crown-star',
    label: 'כתר כוכבים',
    primary: '#FFC83D',
    accent: '#FF6B9C',
    kind: 'crown-star',
    variant: 0,
  },
  { id: 'prism', label: 'מנסרה', primary: '#D8C7FF', accent: '#8BE9FF', kind: 'prism', variant: 0 },
  {
    id: 'ring-station',
    label: 'תחנת טבעת',
    primary: '#8B9BFF',
    accent: '#FFD166',
    kind: 'ring-station',
    variant: 0,
  },
  { id: 'probe', label: 'חללית מחקר', primary: '#B7C4E8', accent: '#FFB94F', kind: 'probe', variant: 0 },
  {
    id: 'laser-beacon',
    label: 'משואת לייזר',
    primary: '#FF6B6B',
    accent: '#FFE066',
    kind: 'laser-beacon',
    variant: 0,
  },
  { id: 'cryo-pod', label: 'תא הקפאה', primary: '#9AD7FF', accent: '#D8F6FF', kind: 'cryo-pod', variant: 0 },
  { id: 'orbiter', label: 'מקיף', primary: '#6BE0C8', accent: '#FFB94F', kind: 'orbiter', variant: 0 },
  { id: 'crescent', label: 'סהר', primary: '#FFF0A8', accent: '#FFD166', kind: 'crescent', variant: 0 },
  { id: 'nova', label: 'נובה', primary: '#FFF2B0', accent: '#FF8A3D', kind: 'nova', variant: 0 },
  { id: 'pulsar', label: 'פולסר', primary: '#B9E8FF', accent: '#7C8CFF', kind: 'pulsar', variant: 0 },
  {
    id: 'docking-port',
    label: 'נמל עגינה',
    primary: '#C7CEE8',
    accent: '#FFB94F',
    kind: 'docking-port',
    variant: 0,
  },
  { id: 'star-map', label: 'מפת כוכבים', primary: '#F4E3B8', accent: '#7C6BFF', kind: 'star-map', variant: 0 },
];

export const SPACE_ITEM_IDS: readonly string[] = SPACE_ITEMS.map((item) => item.id);

const SPACE_ITEM_BY_ID: ReadonlyMap<string, SpaceItem> = new Map(
  SPACE_ITEMS.map((item) => [item.id, item]),
);

export function getSpaceItemById(id: string): SpaceItem | undefined {
  return SPACE_ITEM_BY_ID.get(id);
}
