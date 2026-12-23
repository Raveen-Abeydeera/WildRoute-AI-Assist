export const DEMO_TOKEN = 'demo-temp-token';

export const DEMO_USERS = {
  commuter: {
    _id: 'demo-commuter-001',
    id: 'demo-commuter-001',
    fullName: 'Amara Perera',
    email: 'demo@wildroute.org',
    phone: '+94 77 450 2190',
    address: 'Udawalawe – Buttala Corridor',
    role: 'user',
    points: 140,
    isEmailVerified: true,
    profileImage: null,
  },
  ranger: {
    _id: 'demo-ranger-001',
    id: 'demo-ranger-001',
    fullName: 'Ranger Karthik Silva',
    email: 'ranger@slwildlife.lk',
    phone: '+94 71 882 1992',
    address: 'Sector 4B • Udawalawe HQ',
    role: 'ranger',
    points: 520,
    isEmailVerified: true,
    profileImage: null,
  },
};

export const isDemoSession = () => localStorage.getItem('token') === DEMO_TOKEN;

export const DEMO_SIGHTINGS = [
  {
    _id: 'demo-sighting-1',
    status: 'verified',
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    description:
      'Count: 5 (Herd with Calves) | Behavior: Crossing Road | Notes: Herd of 5 elephants crossing Buttala–Kataragama Rd (B35). Matriarch leading 2 calves eastbound.',
    location: { type: 'Point', coordinates: [81.3012, 6.5518] },
    confirmations: ['u1', 'u2', 'u3'],
    safeVotes: [],
    imageUrl: '/Onbaordingscreen1.png',
    user: {
      _id: 'demo-ranger-001',
      fullName: 'Ranger Karthik Silva',
      phone: '+94 71 882 1992',
      points: 520,
    },
  },
  {
    _id: 'demo-sighting-2',
    status: 'pending',
    createdAt: new Date(Date.now() - 34 * 60 * 1000).toISOString(),
    description:
      'Count: 1 (Tusker) | Behavior: Calm | Notes: Solitary tusker foraging near Habarana–Minneriya road shoulder.',
    location: { type: 'Point', coordinates: [80.8365, 8.0372] },
    confirmations: ['u2'],
    safeVotes: [],
    imageUrl: '/Onbaordingscreen3.png',
    user: {
      _id: 'demo-scout-002',
      fullName: 'Nimal Jayasinghe',
      phone: '+94 77 321 8840',
      points: 210,
    },
  },
  {
    _id: 'demo-sighting-3',
    status: 'pending',
    createdAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
    description:
      'Count: 3 (Herd with Calves) | Behavior: Aggressive | Notes: Blocking Udawalawe corridor lane near culvert. Keep headlights dimmed.',
    location: { type: 'Point', coordinates: [80.9514, 6.4682] },
    confirmations: ['u1', 'u4'],
    safeVotes: ['u5'],
    imageUrl: '/Onbaordingscreen2.png',
    user: {
      _id: 'demo-scout-003',
      fullName: 'Kavindi Fernando',
      phone: '+94 76 551 0912',
      points: 340,
    },
  },
];
