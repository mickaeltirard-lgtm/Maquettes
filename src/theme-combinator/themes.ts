export interface CombinatorAxisOption {
  id: number;
  label: string;
}

export const COLOR_THEMES: readonly CombinatorAxisOption[] = [
  { id: 0, label: '0 · Original' },
  { id: 1, label: '1 · Encre et Craie' },
  { id: 2, label: '2 · Acide Pop' },
  { id: 3, label: '3 · Nocturne Neon' },
  { id: 4, label: '4 · Laterite et Sauge' },
  { id: 5, label: '5 · Outremer Pur' },
  { id: 6, label: '6 · Soleil Seventies' },
  { id: 7, label: '7 · Taiga et Cuivre' },
  { id: 8, label: '8 · Presse Ancienne' },
  { id: 9, label: '9 · Atelier Couture' },
  { id: 10, label: '10 · Atelier Metal' },
];

export const LAYOUT_THEMES: readonly CombinatorAxisOption[] = [
  { id: 0, label: '0 · Original' },
  { id: 1, label: '1 · Casier Bento' },
  { id: 2, label: '2 · Presse Grand Format' },
  { id: 3, label: '3 · Rail Fixe / Flux' },
  { id: 4, label: '4 · Matrice Constructiviste' },
  { id: 5, label: '5 · Escalier Decale' },
  { id: 6, label: '6 · Colonne Monolithique' },
  { id: 7, label: '7 · Rail Horizontal' },
  { id: 8, label: '8 · Fiches Superposees' },
  { id: 9, label: '9 · Cadre Brut' },
  { id: 10, label: '10 · Pleine Largeur / Ilots' },
];

export const MOTION_THEMES: readonly CombinatorAxisOption[] = [
  { id: 0, label: '0 · Original' },
  { id: 1, label: '1 · Fouet Cinetique' },
  { id: 2, label: '2 · Rebonds Elastiques' },
  { id: 3, label: '3 · Glissiere Magnetique' },
  { id: 4, label: '4 · Declic Mecanique' },
  { id: 5, label: '5 · Derive Gravitationnelle' },
  { id: 6, label: '6 · Decoupe Scalpel' },
  { id: 7, label: '7 · Pulsation Stroboscopique' },
  { id: 8, label: '8 · Pliage Origami' },
  { id: 9, label: '9 · Onde Liquide' },
  { id: 10, label: '10 · Verrouillage Laser' },
];

export interface CombinatorState {
  color: number;
  layout: number;
  motion: number;
}

export const INITIAL_COMBINATOR_STATE: CombinatorState = {
  color: 0,
  layout: 0,
  motion: 0,
};

export const COMBINATOR_LABELS = {
  toggleBtn: 'Combinator',
  panelTitle: 'Combinatoire Demo',
  colorAxis: 'Color',
  layoutAxis: 'Layout',
  motionAxis: 'Motion',
  prevAria: 'Previous',
  nextAria: 'Next',
  randomBtn: 'Random',
  resetBtn: 'Reset 0/0/0',
  closeAria: 'Minimize combinator panel',
  reducedMotionNote: 'Reduced motion active — motion presets paused',
  shortcutsHint: 'Shortcuts (outside inputs): Alt+Shift+R Random · Alt+Shift+0 Reset · Alt+Shift+C/L/M Cycle',
} as const;
