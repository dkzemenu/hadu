import * as migration_20261222_060714_initial from './20261222_060714_initial';
import * as migration_20261222_063931_home_hero from './20261222_063931_home_hero';
import * as migration_20261222_071500_fix_lighting_images from './20261222_071500_fix_lighting_images';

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
  {
    up: migration_20261222_071500_fix_lighting_images.up,
    down: migration_20261222_071500_fix_lighting_images.down,
    name: '20261222_071500_fix_lighting_images'
  },
];
