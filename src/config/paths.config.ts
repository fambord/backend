import { join } from 'path';

export const getTypeOrmPaths = (fromDir: string, extensions = '{ts,js}') => ({
  entities: join(fromDir, 'modules', '**', `*.entity.${extensions}`),
  migrations: join(fromDir, 'database', 'migrations', `*.${extensions}`),
});
