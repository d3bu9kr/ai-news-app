// 기본 카테고리만 DB에 저장한다 (실행: node scripts/seedCategories.js)
import { config } from 'dotenv';
import { defaultCategories } from './defaultCategories.js';

config({ path: '.env.local' });

// db 모듈은 불러오는 시점에 DATABASE_URL을 확인하므로 환경변수 로드 후 import한다
const { db } = await import('../lib/db/index.js');
const { categories } = await import('../lib/db/schema.js');

// 이미 있는 카테고리는 건너뛰므로 여러 번 실행해도 안전하다
const inserted = await db
  .insert(categories)
  .values(defaultCategories)
  .onConflictDoNothing()
  .returning({ id: categories.id });

console.log(`카테고리 ${inserted.length}개를 저장했습니다.`);
