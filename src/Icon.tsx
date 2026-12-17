const paths = {
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  down: 'm6 9 6 6 6-6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  close: 'M6 6l12 12M6 18 18 6',
  database: 'M4 6a8 3.5 0 1 0 16 0 8 3.5 0 1 0-16 0M4 6v12a8 3.5 0 0 0 16 0V6M4 12a8 3.5 0 0 0 16 0',
  warning: 'M10.3 4a2 2 0 0 1 3.4 0l8.1 14a2 2 0 0 1-1.7 3H3.9a2 2 0 0 1-1.7-3zM12 9v4m0 4v.1',
  rate: 'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M9 15l6-6M9 9h.1M15 15h.1',
  errors: 'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M12 8v5m0 3v.1',
  requests: 'M2 12h5l3-9 4 18 3-9h5',
  search: 'M3 10.5a7.5 7.5 0 1 0 15 0 7.5 7.5 0 1 0-15 0M16 16l5 5',
  notifications: 'M5 11a7 7 0 1 1 14 0q0 4 2 6H3q2-2 2-6M10 20q2 3 4 0',
  'auth-api': 'M12 2 4 5v7q0 6 8 10 8-4 8-10V5zM9 12l2 2 4-4',
  'payments-api': 'M3 5h18v14H3zM3 10h18M7 15h3',
  'media-resize': 'M3 3h18v18H3zM3 17l6-6 4 4 3-3 5 5M15 8h.1',
  'web-gateway': 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
  ledger: 'M5 19V5q0-2 2-2h12v18H7a2 2 0 1 1 0-4h12M9 7h6M9 11h4',
  reports: 'M4 20V10h3v10zm7 0V4h3v16zm7 0v-7h3v7z',
}

export function Icon({ id, size = 18 }: { id: string, size?: number }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} stroke="currentColor"
    strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[id as keyof typeof paths]} />
  </svg>
}
