import 'dotenv/config';
const secret = process.env.JWT_SECRET;
if (!secret || secret === 'replace-with-a-long-random-secret') {
  throw new Error('Set JWT_SECRET in environment variables or backend/.env');
}
export { secret };
