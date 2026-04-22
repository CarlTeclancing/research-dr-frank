// Default team data - can be modified by admins and stored in localStorage
export const DEFAULT_TEAM = [
  {
    id: 1,
    name: 'Dr. Sarah Johnson',
    role: 'Director of Research',
    initials: 'SJ',
    // color: '#2b9348',
    image: null,
    display_order: 1,
  },
  {
    id: 2,
    name: 'Prof. Michael Chen',
    role: 'Lead Computational Scientist',
    initials: 'MC',
    // color: '#2b9348',
    image: null,
    display_order: 2,
  },
  {
    id: 3,
    name: 'Dr. Emma Rodriguez',
    role: 'Materials Science Specialist',
    initials: 'ER',
    // color: '#2b9348',
    image: null,
    display_order: 3,
  },
];

// Load team data from localStorage or return default
export const loadTeam = () => {
  try {
    const stored = localStorage.getItem('teamData');
    return stored ? JSON.parse(stored) : DEFAULT_TEAM;
  } catch {
    return DEFAULT_TEAM;
  }
};

// Save team data to localStorage
export const saveTeam = (team) => {
  try {
    localStorage.setItem('teamData', JSON.stringify(team));
    return true;
  } catch {
    return false;
  }
};

// Generate unique ID for new team members
export const generateId = (team) => {
  return Math.max(...team.map(m => m.id || 0), 0) + 1;
};
