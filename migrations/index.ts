import * as migration_20261222_060714_initial from './20261222_060714_initial';
import * as migration_20261222_063931_home_hero from './20261222_063931_home_hero';

export const migrations = [
  {
    up: migration_20261222_060714_initial.up,
    down: migration_20261222_060714_initial.down,
    name: '20261222_060714_initial',
  },
  {
    up: migration_20261222_063931_home_hero.up,
    down: migration_20261222_063931_home_hero.down,
    name: '20261222_063931_home_hero'
  },
];
