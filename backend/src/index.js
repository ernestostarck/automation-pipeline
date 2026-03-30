import { config } from "./config.js";
import { app } from "./app.js";
import { initDb } from "./db/initDb.js";

await initDb();

app.listen(config.port, () => {
  console.log(`API escuchando en http://localhost:${config.port}`);
});
