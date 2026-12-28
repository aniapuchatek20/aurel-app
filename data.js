const SCENT_CATALOG = [
  { id: 'coffee', name: 'Roasted Coffee', category: 'Warm' },
  { id: 'vanilla', name: 'Madagascar Vanilla', category: 'Cozy' },
  { id: 'rain', name: 'Summer Rain', category: 'Fresh' },
  { id: 'woods', name: 'Cedar & Pine Woods', category: 'Woody' },
  { id: 'citrus', name: 'Bergamot & Citrus', category: 'Fresh' },
  { id: 'floral', name: 'White Neroli Floral', category: 'Floral' }
];

let atmospheres = JSON.parse(localStorage.getItem('aurel_atmospheres')) || [
  {
    id: 'morning-ritual',
    name: 'Morning Ritual',
    mood: 'Fresh',
    desc: 'Gentle brightening light with freshly roasted coffee and crisp citrus.',
    lightPreset: 'Soft white',
    brightness: 80,
    color: '#FFE8C2',
    blend: { slot1: 70, slot2: 0, slot3: 30 },
    gradient: 'linear-gradient(135deg, #9E7B56 0%, #D9B99B 100%)',
    favorite: true
  },
  {
    id: 'evening-reset',
    name: 'Evening Reset',
    mood: 'Calm',
    desc: 'Your space is set for a slower evening.',
    lightPreset: 'Warm white',
    brightness: 65,
    color: '#F5C682',
    blend: { slot1: 20, slot2: 80, slot3: 0 },
    gradient: 'linear-gradient(135deg, #4A3B32 0%, #B38A58 100%)',
    favorite: true
  },
  {
    id: 'deep-focus',
    name: 'Deep Focus',
    mood: 'Focused',
    desc: 'Balanced neutral illumination without distractions, paired with subtle rain.',
    lightPreset: 'Neutral',
    brightness: 90,
    color: '#A8C5D1',
    blend: { slot1: 40, slot2: 0, slot3: 60 },
    gradient: 'linear-gradient(135deg, #3B4954 0%, #7D95A3 100%)',
    favorite: false
  },
  {
    id: 'sleep-mode',
    name: 'Sleep Mode',
    mood: 'Cozy',
    desc: 'Dimmed amber glow and calming vanilla mist for deep rest.',
    lightPreset: 'Warm white',
    brightness: 20,
    color: '#E5B299',
    blend: { slot1: 0, slot2: 50, slot3: 50 },
    gradient: 'linear-gradient(135deg, #24201E 0%, #5C4D43 100%)',
    favorite: false
  },
  {
    id: 'spa-moment',
    name: 'Spa Moment',
    mood: 'Romantic',
    desc: 'Soft candle-like glow with comforting vanilla and fresh rain notes.',
    lightPreset: 'Selected color',
    brightness: 55,
    color: '#B5C4B1',
    blend: { slot1: 0, slot2: 60, slot3: 40 },
    gradient: 'linear-gradient(135deg, #485449 0%, #96A897 100%)',
    favorite: false
  }
];

let deviceState = JSON.parse(localStorage.getItem('aurel_device')) || {
  power: true,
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

let activeAtmosphereId = localStorage.getItem('aurel_active_id') || 'evening-reset';
let selectedDetailId = activeAtmosphereId;
let editingAtmosphereId = null;

function saveState() {
  localStorage.setItem('aurel_atmospheres', JSON.stringify(atmospheres));
  localStorage.setItem('aurel_device', JSON.stringify(deviceState));
  localStorage.setItem('aurel_active_id', activeAtmosphereId);
}
