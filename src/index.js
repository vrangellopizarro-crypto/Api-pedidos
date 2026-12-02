import app from './app.js';
import { PORT } from './config.js';

app.listen(PORT, '0.0.0.0', () => {
  console.log("servidor esta escuchado por el port", PORT);
});
