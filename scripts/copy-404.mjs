// GitHub Pages no soporta rutas de BrowserRouter en acceso directo.
// Copiamos index.html a 404.html para que Pages sirva la SPA y el router resuelva la ruta.
import { copyFileSync, existsSync } from 'node:fs';

const source = 'dist/index.html';
const target = 'dist/404.html';

if (!existsSync(source)) {
  console.error(`No existe ${source}. Corré "npm run build" primero.`);
  process.exit(1);
}

copyFileSync(source, target);
console.log(`Creado ${target}`);

