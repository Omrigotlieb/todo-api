import { createApp } from './app';

const app = createApp();
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  process.stdout.write(`Server running on port ${PORT}\n`);
});
