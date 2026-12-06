const paths = {
  moon: '<path d="M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z"/><path d="M8 12h8"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  radio: '<path d="M4 13a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-2v-7h4M4 13h4v7H6a2 2 0 0 1-2-2Z"/>',
  wallpaper: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8m-4-4v4M3 15l5-4 3 3 4-5 6 6"/>',
  setting: '<circle cx="12" cy="12" r="3"/><path d="M9.7 3h4.6l.6 2.4 1.3.8 2.4-.7 2.3 4-1.8 1.7v1.6l1.8 1.7-2.3 4-2.4-.7-1.3.8-.6 2.4H9.7l-.6-2.4-1.3-.8-2.4.7-2.3-4L4.9 13v-1.6L3.1 9.7l2.3-4 2.4.7 1.3-.8z"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  mute: '<path d="M11 5 6 9H3v6h3l5 4V5Zm5 4 6 6m0-6-6 6"/>',
  heart: '<path d="M20.8 8.6c0 4.5-8.8 9.8-8.8 9.8S3.2 13.1 3.2 8.6a4.4 4.4 0 0 1 8.8-.6 4.4 4.4 0 0 1 8.8.6Z"/>',
  star: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  rain: '<path d="M7 16H6a4 4 0 1 1 .5-8 6 6 0 0 1 11.4 2H19a3 3 0 0 1 0 6h-1M9 16l-1 4m5-4-1 4m5-4-1 4"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  play: '<path d="m8 5 12 7-12 7Z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  book: '<path d="M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 1 1 0-4h14M8 7h8m-8 4h6"/>',
  cmd: '<path d="m5 7 5 5-5 5m8 0h6"/>',
};

export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
