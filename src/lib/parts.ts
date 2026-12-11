export interface PartDef {
  id: string;
  label: string;
  group: 'body' | 'small';
}

export const PARTS: PartDef[] = [
  { id: 'bumper_front', label: 'Бампер передний', group: 'body' },
  { id: 'bumper_rear', label: 'Бампер задний', group: 'body' },
  { id: 'hood_full', label: 'Капот целиком', group: 'body' },
  { id: 'hood_strip', label: 'Полоса капот', group: 'body' },
  { id: 'headlight_l', label: 'Фара левая', group: 'body' },
  { id: 'headlight_r', label: 'Фара правая', group: 'body' },
  { id: 'fender_front_l', label: 'Крыло переднее левое', group: 'body' },
  { id: 'fender_front_r', label: 'Крыло переднее правое', group: 'body' },
  { id: 'mirror_l', label: 'Зеркало левое', group: 'body' },
  { id: 'mirror_r', label: 'Зеркало правое', group: 'body' },
  { id: 'a_pillar_l', label: 'Стойка лобового лев.', group: 'body' },
  { id: 'a_pillar_r', label: 'Стойка лобового прав.', group: 'body' },
  { id: 'roof_full', label: 'Крыша целиком', group: 'body' },
  { id: 'roof_strip', label: 'Полоса крыша', group: 'body' },
  { id: 'sunroof', label: 'Люк / Панорама', group: 'body' },
  { id: 'door_front_l', label: 'Дверь передняя левая', group: 'body' },
  { id: 'door_front_r', label: 'Дверь передняя правая', group: 'body' },
  { id: 'door_rear_l', label: 'Дверь задняя левая', group: 'body' },
  { id: 'door_rear_r', label: 'Дверь задняя правая', group: 'body' },
  { id: 'sill_l', label: 'Порог левый', group: 'body' },
  { id: 'sill_r', label: 'Порог правый', group: 'body' },
  { id: 'fender_rear_l', label: 'Крыло заднее левое', group: 'body' },
  { id: 'fender_rear_r', label: 'Крыло заднее правое', group: 'body' },
  { id: 'trunk_lid', label: 'Крышка багажника', group: 'body' },
  { id: 'cargo_zone', label: 'Погрузочная зона', group: 'body' },
  { id: 'spoiler', label: 'Спойлер', group: 'body' },
  { id: 'door_cups', label: 'Под ручками (4 шт)', group: 'small' },
  { id: 'interior_gloss', label: 'Внутрянка / Рояльный лак', group: 'small' },
  { id: 'door_jambs', label: 'Глянцевые стойки дверей', group: 'body' },
  { id: 'fog_lights', label: 'ПТФ', group: 'small' },
  { id: 'rear_lights', label: 'Фары задние (фонари)', group: 'small' },
  { id: 'mirror_bottoms', label: 'Лопухи зеркал (низ)', group: 'small' },
];

export const PART_LABEL: Record<string, string> = Object.fromEntries(
  PARTS.map((p) => [p.id, p.label]),
);

export interface PresetDef {
  id: string;
  name: string;
  parts: string[];
}

export const BUILTIN_PRESETS: PresetDef[] = [
  {
    id: 'full_body',
    name: 'Весь кузов',
    parts: PARTS.filter((p) => p.group === 'body').map((p) => p.id),
  },
  {
    id: 'full_front',
    name: 'Морда целиком',
    parts: [
      'bumper_front',
      'hood_full',
      'headlight_l',
      'headlight_r',
      'fender_front_l',
      'fender_front_r',
      'mirror_l',
      'mirror_r',
      'a_pillar_l',
      'a_pillar_r',
    ],
  },
  {
    id: 'risk_zone',
    name: 'Зона риска',
    parts: [
      'bumper_front',
      'hood_strip',
      'headlight_l',
      'headlight_r',
      'mirror_l',
      'mirror_r',
      'fender_front_l',
      'fender_front_r',
      'a_pillar_l',
      'a_pillar_r',
    ],
  },
];
