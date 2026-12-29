import { PowerSyncDatabase } from '@powersync/react-native';

import type { Base } from './base';
import { ESQUEMA } from './esquema';

export const abrirNativa = (archivo: string): Base =>
  new PowerSyncDatabase({ schema: ESQUEMA, database: { dbFilename: archivo } });
