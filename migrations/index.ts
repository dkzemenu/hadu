import * as migration_20261222_060714_initial from './20261222_060714_initial';

export const migrations = [
  {
    up: migration_20261222_060714_initial.up,
    down: migration_20261222_060714_initial.down,
    name: '20261222_060714_initial'
  },
];
