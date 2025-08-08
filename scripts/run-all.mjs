import { exec } from 'child_process';
import { promisify } from 'util';

const run = promisify(exec);

const main = async () => {
  try {
    console.log('▶ Seeding...');
    await run('npm run seed', { stdio: 'inherit', shell: true });

    console.log('▶ Syncing...');
    await run('npm run sync', { stdio: 'inherit', shell: true });

    console.log('✅ Done all!');
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
};

main();