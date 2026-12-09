/*
 * Memory Course - unified professional colour palette.
 * Loaded right after each page's Tailwind config. It folds the
 * playful purple / pink / fuchsia accents into one calm indigo + blue
 * palette, so every page shares the same look without editing each class.
 */
(function () {
  if (!window.tailwind) return;
  var indigo = { 50: '#eef2ff', 100: '#e0e7ff', 200: '#c7d2fe', 300: '#a5b4fc', 400: '#818cf8', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca', 800: '#3730a3', 900: '#312e81', 950: '#1e1b4b' };
  var blue   = { 50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd', 400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8', 800: '#1e40af', 900: '#1e3a8a', 950: '#172554' };
  var cfg = window.tailwind.config = window.tailwind.config || {};
  cfg.theme = cfg.theme || {};
  var ext = cfg.theme.extend = cfg.theme.extend || {};
  ext.colors = ext.colors || {};
  ext.colors.purple = indigo;
  ext.colors.violet = indigo;
  ext.colors.fuchsia = indigo;
  ext.colors.brand = indigo;
  ext.colors.pink = blue;
})();
