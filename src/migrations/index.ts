import * as migration_20260805_160126_initial from './20260805_160126_initial';

export const migrations = [
  {
    up: migration_20260805_160126_initial.up,
    down: migration_20260805_160126_initial.down,
    name: '20260805_160126_initial'
  },
];
