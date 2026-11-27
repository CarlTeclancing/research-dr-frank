const commonProps = {
  width: '30',
  height: '30',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '1.8',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
};

const iconMap = {
  consulting: (
    <svg {...commonProps}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l2.5 2.5" />
      <path d="M9 3h6" />
    </svg>
  ),

  analysis: (
    <svg {...commonProps}>
      <path d="M4 19h16" />
      <path d="M7 16V9" />
      <path d="M12 16V5" />
      <path d="M17 16v-3" />
    </svg>
  ),

  training: (
    <svg {...commonProps}>
      <path d="M3 8.5 12 4l9 4.5L12 13 3 8.5Z" />
      <path d="M7 10.5V15c0 1.2 2.2 3 5 3s5-1.8 5-3v-4.5" />
      <path d="M21 8.5v5" />
    </svg>
  ),

  collaboration: (
    <svg {...commonProps}>
      <circle cx="8" cy="8" r="3" />
      <circle cx="16" cy="8" r="3" />
      <path d="M3.5 18a4.5 4.5 0 0 1 9 0" />
      <path d="M11.5 18a4.5 4.5 0 0 1 9 0" />
    </svg>
  ),

  engineering: (
    <svg {...commonProps}>
      <path d="m14 6 4 4" />
      <path d="m6 18 8-8" />
      <path d="m5 19 3-1 9-9-2-2-9 9-1 3Z" />
      <path d="M15 5 19 9" />
    </svg>
  ),

  computational: (
    <svg {...commonProps}>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M9 9h.01" />
      <path d="M15 9h.01" />
      <path d="M9 15h.01" />
      <path d="M15 15h.01" />
      <path d="M9 12h6" />
    </svg>
  ),

  science: (
    <svg {...commonProps}>
      <path d="M10 3v5.5a2.5 2.5 0 0 1-.48 1.47L6 15.2A1.2 1.2 0 0 0 7 17h10a1.2 1.2 0 0 0 1-1.8l-3.52-5.23A2.5 2.5 0 0 1 14 8.5V3" />
      <path d="M8.5 13h7" />
      <path d="M9 21h6" />
    </svg>
  ),

  software: (
    <svg {...commonProps}>
      <path d="m8 9-3 3 3 3" />
      <path d="m16 9 3 3-3 3" />
      <path d="m13 6-2 12" />
    </svg>
  ),

  communication: (
    <svg {...commonProps}>
      <path d="M4 6h16v10H8l-4 4V6Z" />
      <path d="M8 10h8" />
      <path d="M8 13h5" />
    </svg>
  ),

  integrity: (
    <svg {...commonProps}>
      <path d="M12 3 5 6v5c0 4.5 3 7.5 7 10 4-2.5 7-5.5 7-10V6l-7-3Z" />
      <path d="m9.5 12 1.8 1.8L15 10.2" />
    </svg>
  ),

  insight: (
    <svg {...commonProps}>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.75c.6.44 1 1.1 1 1.85V17h6v-.4c0-.75.4-1.41 1-1.85A7 7 0 0 0 12 2Z" />
    </svg>
  ),

  // Calendar icon
  calendar: (
    <svg {...commonProps}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4" />
      <path d="M8 3v4" />
      <path d="M3 10h18" />
      <path d="M8 14h.01" />
      <path d="M12 14h.01" />
      <path d="M16 14h.01" />
      <path d="M8 17h.01" />
      <path d="M12 17h.01" />
    </svg>
  ),

  // Clock icon
  clock: (
    <svg {...commonProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),

  // Location icon
  location: (
    <svg {...commonProps}>
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  ),

  fallback: (
    <svg {...commonProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5" />
      <path d="M12 16h.01" />
    </svg>
  ),
};

function normalizeIconKey(icon, title = '') {
  const raw = `${icon || ''} ${title}`.toLowerCase();

  if (raw.includes('calendar') || raw.includes('date')) return 'calendar';
  if (raw.includes('clock') || raw.includes('time')) return 'clock';
  if (
    raw.includes('location') ||
    raw.includes('venue') ||
    raw.includes('address')
  )
    return 'location';

  if (raw.includes('()') || raw.includes('consult')) return 'consulting';
  if (
    raw.includes('[]') ||
    raw.includes('analysis') ||
    raw.includes('simulation') ||
    raw.includes('data')
  )
    return 'analysis';

  if (
    raw.includes('<>') ||
    raw.includes('training') ||
    raw.includes('workshop')
  )
    return 'training';

  if (raw.includes('{}') || raw.includes('collabor') || raw.includes('partner'))
    return 'collaboration';

  if (raw.includes('engineer')) return 'engineering';
  if (raw.includes('comput') || raw.includes('method')) return 'computational';
  if (raw.includes('science') || raw.includes('research')) return 'science';
  if (raw.includes('software') || raw.includes('code')) return 'software';

  if (
    raw.includes('contact') ||
    raw.includes('message') ||
    raw.includes('mail') ||
    raw.includes('press') ||
    raw.includes('[@]') ||
    raw.includes('[p]')
  )
    return 'communication';

  if (raw.includes('ethic') || raw.includes('integrity') || raw.includes('!!'))
    return 'integrity';

  if (
    raw.includes('knowledge') ||
    raw.includes('open') ||
    raw.includes('rigor') ||
    raw.includes('insight')
  )
    return 'insight';

  if (raw.includes('[r]')) return 'science';

  return 'fallback';
}

export default function ContentIcon({ icon, title }) {
  return iconMap[normalizeIconKey(icon, title)] || iconMap.fallback;
}
