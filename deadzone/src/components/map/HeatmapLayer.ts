import type { CircleLayer, HeatmapLayer } from 'react-map-gl';

export const heatmapLayer: HeatmapLayer = {
  id: 'signal-heatmap',
  maxzoom: 17,
  type: 'heatmap',
  paint: {
    'heatmap-weight': ['interpolate', ['linear'], ['get', 'mag'], 0, 0, 1, 1],
    'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 1, 15, 2.5],
    'heatmap-color': [
      'interpolate',
      ['linear'],
      ['heatmap-density'],
      0,
      'rgba(0, 0, 0, 0)',
      0.2,
      '#00FF9F', // Fast / low frustration density
      0.55,
      '#FCEE0A', // Spotty
      0.85,
      '#FF003C', // High dead-zone frustration hotspot
    ],
    'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 4, 9, 22, 15, 34],
    'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0.85, 16, 0.25],
  },
};

export const signalPointHaloLayer: CircleLayer = {
  id: 'signal-points-halo',
  type: 'circle',
  minzoom: 12,
  paint: {
    'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 8, 16, 16],
    'circle-color': [
      'match',
      ['get', 'quality'],
      'DEAD_ZONE',
      '#FF003C',
      'SPOTTY',
      '#FCEE0A',
      'FAST',
      '#00FF9F',
      '#00F0FF',
    ],
    'circle-opacity': ['interpolate', ['linear'], ['zoom'], 12, 0.12, 15, 0.25],
    'circle-blur': 0.8,
  },
};

export const signalPointsLayer: CircleLayer = {
  id: 'signal-points',
  type: 'circle',
  minzoom: 11,
  paint: {
    'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 3, 15, 6, 18, 9],
    'circle-color': [
      'match',
      ['get', 'quality'],
      'DEAD_ZONE',
      '#FF003C',
      'SPOTTY',
      '#FCEE0A',
      'FAST',
      '#00FF9F',
      '#00F0FF',
    ],
    'circle-stroke-width': 1.5,
    'circle-stroke-color': '#050A0E',
    'circle-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0.5, 14, 0.95],
  },
};
