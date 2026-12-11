export const bodyPartLabels: Record<string, string> = {
  waist: 'Abdominales y core',
  'upper legs': 'Piernas y glúteos',
  back: 'Espalda',
  'lower legs': 'Pantorrillas',
  chest: 'Pecho',
  'upper arms': 'Brazos',
  'lower arms': 'Antebrazos',
  cardio: 'Cardio',
  shoulders: 'Hombros',
  neck: 'Cuello',
};

export const equipmentLabels: Record<string, string> = {
  'body weight': 'Peso corporal',
  dumbbell: 'Mancuernas',
  barbell: 'Barra',
  cable: 'Polea',
  'leverage machine': 'Máquina',
  'sled machine': 'Prensa / trineo',
  'smith machine': 'Máquina Smith',
  'stationary bike': 'Bicicleta',
  'elliptical machine': 'Elíptica',
  'stepmill machine': 'Escaladora',
  'wheel roller': 'Rodillo abdominal',
};

export const bodyPartLabel = (key: string) => bodyPartLabels[key] ?? key;
export const equipmentLabel = (key: string) => equipmentLabels[key] ?? key;
