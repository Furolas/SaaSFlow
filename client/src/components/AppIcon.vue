<script setup>
defineProps({ name: String, size: { type: Number, default: 20 } })
const paths = {
  dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  customers:
    'M4 5h16v15H4z M2 8h4 M2 12h4 M2 16h4 M10 15q3-4 6 0 M15 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  leads: 'M3 5h18l-7 8v5l-4 2v-7z',
  users:
    'M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M5 20v-2a7 6 0 0 1 14 0v2 M18 5q5 3 1 7 M20 15q3 1 3 5',
  teams: 'M9 3h6v5H9z M2 16h6v5H2z M16 16h6v5h-6z M12 8v4 M5 16v-4h14v4',
  subscription: 'M3 5h18v14H3z M3 10h18 M6 15h4',
  profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21a8 8 0 0 1 16 0',
  menu: 'M3 4h18v16H3z M9 4v16',
  chevron: 'm7 10 5 5 5-5',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  building:
    'M4 21V6l10-3v18 M14 9h6v12 M2 21h20 M7 8h1m2-1h1m-4 5h1m2-1h1m-4 5h1m2-1h1',
  eye: 'M2 12q10-14 20 0-10 14-20 0 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  calendar: 'M4 5h16v16H4z M4 10h16 M8 3v4m8-4v4',
  chart: 'M3 20h18 M6 16v-5m6 5V5m6 11V8',
  logout: 'M10 4H4v16h6 M9 12h12m-5-5 5 5-5 5',
  layers: 'm2 8 10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
}
</script>
<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linejoin="round"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path :d="paths[name]" />
  </svg>
</template>
