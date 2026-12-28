const SCENT_CATALOG = [
  { id: 'coffee', name: 'Roasted Coffee', category: 'Warm', color: '#8C583A' },
  { id: 'vanilla', name: 'Madagascar Vanilla', category: 'Cozy', color: '#E6C280' },
  { id: 'rain', name: 'Summer Rain', category: 'Fresh', color: '#7FA6B8' },
  { id: 'woods', name: 'Cedar & Pine Woods', category: 'Woody', color: '#6E7F68' },
  { id: 'citrus', name: 'Bergamot & Citrus', category: 'Fresh', color: '#D9A756' },
  { id: 'floral', name: 'White Neroli Floral', category: 'Floral', color: '#D4A5A5' }
];

let atmospheres = JSON.parse(localStorage.getItem('aurel_atmospheres_v6')) || [
  {
    id: 'morning-ritual',
    name: 'Morning Ritual',
    mood: 'Fresh',
    desc: 'Gentle morning sunlight with freshly roasted coffee and crisp citrus.',
    lightPreset: 'Soft white',
    brightness: 85,
    color: '#FFE8C2',
    blend: { slot1: 70, slot2: 0, slot3: 30 },
    gradient: 'radial-gradient(circle at 80% 20%, #F7DFB9 0%, #C69F73 48%, #7D5E3F 100%)',
    favorite: true
  },
  {
    id: 'evening-reset',
    name: 'Evening Reset',
    mood: 'Calm',
    desc: 'Warm ambient light and comforting vanilla for a slower evening.',
    lightPreset: 'Warm white',
    brightness: 65,
    color: '#F5C682',
    blend: { slot1: 20, slot2: 80, slot3: 0 },
    gradient: 'radial-gradient(circle at 25% 25%, #D9A973 0%, #8A6240 52%, #3A2A1E 100%)',
    favorite: true
  },
  {
    id: 'deep-focus',
    name: 'Deep Focus',
    mood: 'Focused',
    desc: 'Balanced neutral illumination without distractions, paired with summer rain.',
    lightPreset: 'Neutral',
    brightness: 90,
    color: '#A8C5D1',
    blend: { slot1: 40, slot2: 0, slot3: 60 },
    gradient: 'radial-gradient(circle at 75% 20%, #B8D0DC 0%, #6A8594 52%, #2E3D47 100%)',
    favorite: false
  },
  {
    id: 'sleep-mode',
    name: 'Sleep Mode',
    mood: 'Cozy',
    desc: 'Dimmed amber glow and calming mist for deep, uninterrupted rest.',
    lightPreset: 'Warm white',
    brightness: 20,
    color: '#E5B299',
    blend: { slot1: 0, slot2: 50, slot3: 50 },
    gradient: 'radial-gradient(circle at 30% 70%, #8F6552 0%, #4A362D 50%, #1C1715 100%)',
    favorite: false
  },
  {
    id: 'spa-moment',
    name: 'Spa Moment',
    mood: 'Romantic',
    desc: 'Soft candle-like glow with soothing vanilla and fresh rain notes.',
    lightPreset: 'Selected color',
    brightness: 55,
    color: '#B5C4B1',
    blend: { slot1: 0, slot2: 60, slot3: 40 },
    gradient: 'radial-gradient(circle at 70% 30%, #C4D4C0 0%, #758A72 52%, #364235 100%)',
    favorite: false
  }
];

let deviceState = JSON.parse(localStorage.getItem('aurel_device_v6')) || {
  power: true,
  bleConnected: false,
  name: 'AURÉL One',
  room: 'Living Room',
  lightOn: true,
  brightness: 65,
  temp: 2700,
  color: '#F5C682',
  scentOn: true,
  mistIntensity: 60,
  slots: [
    { slot: 1, scentId: 'coffee', level: 82, ratio: 20 },
    { slot: 2, scentId: 'vanilla', level: 68, ratio: 80 },
    { slot: 3, scentId: 'rain', level: 91, ratio: 0 }
  ]
};

let activeAtmosphereId = localStorage.getItem('aurel_active_id_v6') || 'evening-reset';
let selectedDetailId = activeAtmosphereId;
let editingAtmosphereId = null;

function saveState() {
  localStorage.setItem('aurel_atmospheres_v6', JSON.stringify(atmospheres));
  localStorage.setItem('aurel_device_v6', JSON.stringify(deviceState));
  localStorage.setItem('aurel_active_id_v6', activeAtmosphereId);
}
