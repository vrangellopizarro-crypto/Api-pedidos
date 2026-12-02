import app from './app.js';
import { PORT } from './config.js';

app.listen(PORT, () => {
  console.log("servidor esta escuchado por el port", PORT);
});
