import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL 환경변수가 설정되지 않았습니다.');
}

// Neon HTTP 드라이버로 연결한다 (서버 전용, 클라이언트 컴포넌트에서 import 금지)
const sql = neon(process.env.DATABASE_URL);

export const db = drizzle({ client: sql });
