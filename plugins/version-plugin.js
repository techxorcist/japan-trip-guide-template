import { writeFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
import { randomBytes } from 'crypto';

export default function versionPlugin() {
  const hash = randomBytes(8).toString('hex');

  return {
    name: 'version-plugin',
    config() {
      return {
        define: {
          __BUILD_HASH__: JSON.stringify(hash),
        },
      };
    },
    writeBundle(options) {
      const dir = options.dir || resolve('dist');
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        resolve(dir, 'version.json'),
        JSON.stringify({ hash })
      );
    },
  };
}
