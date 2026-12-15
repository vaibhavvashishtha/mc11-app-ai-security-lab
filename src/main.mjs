import { createApp } from './server.mjs';
const app = createApp();
app.server.listen(app.config.port, '127.0.0.1', () => {
  console.log(`Vyom care panel on http://localhost:${app.config.port}  (Ctrl+C to stop)`);
});
