// Bundle only the WebGL scene. The shell and motion code remain readable native ESM.
import { rolldown } from 'rolldown';
import { fileURLToPath } from 'node:url';
const path = name => fileURLToPath(new URL(name, import.meta.url));
const build = await rolldown({input:path('../scene-source.js'), platform:'browser'});
await build.write({file:path('../runtime/scene.js'), format:'es', minify:true, legalComments:'inline'});
await build.close();
