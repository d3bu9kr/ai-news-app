// 기본 카테고리와 예제 기사를 DB에 저장한다 (실행: node scripts/seedSample.js)
// 기사 내용과 회사명은 모두 가상이며, guid가 'sample-'로 시작한다
import { config } from 'dotenv';

config({ path: '.env.local' });

// db 모듈은 불러오는 시점에 DATABASE_URL을 확인하므로 환경변수 로드 후 import한다
const { db } = await import('../lib/db/index.js');
const { articles, categories } = await import('../lib/db/schema.js');

const sampleCategories = [
  { name: 'LLM/생성AI', slug: 'llm', color: '#3B82F6' },
  { name: '로보틱스', slug: 'robotics', color: '#F97316' },
  { name: '이미지/영상AI', slug: 'image-video', color: '#A855F7' },
  { name: '자율주행', slug: 'autonomous-driving', color: '#10B981' },
  { name: 'AI 정책/규제', slug: 'policy', color: '#EF4444' },
  { name: '기업/투자', slug: 'business', color: '#EAB308' },
  { name: '기타', slug: 'etc', color: '#6B7280' },
];

const sampleArticles = [
  {
    guid: 'sample-001',
    categorySlug: 'llm',
    sourceName: 'TechCrunch',
    sourceUrl: 'https://example.com/news/lumenforge-small-language-model',
    publishedAt: new Date('2026-12-18T15:30:00Z'),
    originalTitle: 'Lumenforge releases a small language model that runs entirely on a laptop',
    originalSummary:
      'Lumenforge has released Ember, a compact language model that runs on a laptop without an internet connection. The startup says it handles summarization and coding help while keeping user data on the device. Developers can download the model for free, while larger companies will need a paid license.',
    translatedTitle: '루멘포지, 노트북에서 단독 실행되는 소형 언어 모델 공개',
    translatedSummary:
      "루멘포지가 인터넷 연결 없이 노트북에서 실행되는 소형 언어 모델 '엠버'를 공개했다. 회사 측은 사용자 데이터를 기기 안에 둔 채 문서 요약과 코딩 보조를 처리할 수 있다고 설명했다. 개발자는 모델을 무료로 내려받을 수 있다. 규모가 큰 기업은 유료 라이선스를 구매해야 한다.",
  },
  {
    guid: 'sample-002',
    categorySlug: 'robotics',
    sourceName: 'The Verge',
    sourceUrl: 'https://example.com/news/harborline-warehouse-robot',
    publishedAt: new Date('2026-12-17T18:00:00Z'),
    originalTitle: 'This warehouse robot learns new tasks by watching people work',
    originalSummary:
      'Harborline Robotics has unveiled a two-armed robot that learns warehouse tasks from short video demonstrations. In a demo, it sorted boxes it had not seen before, though it struggled with soft packaging. A pilot with a logistics company is planned for next spring.',
    translatedTitle: '사람의 작업을 보고 새 업무를 배우는 물류 로봇',
    translatedSummary:
      '하버라인 로보틱스가 짧은 시연 영상을 보고 창고 업무를 익히는 양팔 로봇을 선보였다. 시연에서 로봇은 처음 보는 상자를 분류해 냈다. 다만 부드러운 포장재를 다루는 데는 어려움을 겪었다. 내년 봄 한 물류 기업과 시범 운영을 시작할 예정이다.',
  },
  {
    guid: 'sample-003',
    categorySlug: 'image-video',
    sourceName: 'The Verge',
    sourceUrl: 'https://example.com/news/pixelmoor-video-editor',
    publishedAt: new Date('2026-12-16T14:15:00Z'),
    originalTitle: "Pixelmoor's new AI video editor lets you change a scene by describing it",
    originalSummary:
      'Pixelmoor is adding a text-based editing tool to its video app. Users can change the lighting, weather, or background of a clip by typing a description. Every edited video will carry a label showing that AI was used. The feature is launching in beta for paid subscribers.',
    translatedTitle: '픽셀무어, 글로 설명하면 장면을 바꿔 주는 AI 영상 편집기 출시',
    translatedSummary:
      '픽셀무어가 영상 앱에 텍스트 기반 편집 도구를 추가한다. 사용자는 원하는 내용을 입력해 영상의 조명, 날씨, 배경을 바꿀 수 있다. 편집된 모든 영상에는 AI 사용 사실을 알리는 라벨이 붙는다. 이 기능은 유료 구독자에게 베타로 먼저 제공된다.',
  },
  {
    guid: 'sample-004',
    categorySlug: 'policy',
    sourceName: 'TechCrunch',
    sourceUrl: 'https://example.com/news/ai-hiring-tools-disclosure',
    publishedAt: new Date('2026-12-15T09:45:00Z'),
    originalTitle: 'Lawmakers propose disclosure rules for AI hiring tools',
    originalSummary:
      'A group of lawmakers has introduced a proposal requiring companies to tell applicants when AI is used to screen them. Applicants could also request a human review of a rejection. Business groups say the rules would raise costs for smaller employers. A public hearing is expected early next year.',
    translatedTitle: 'AI 채용 도구 사용 고지 의무화 법안 발의',
    translatedSummary:
      '채용 심사에 AI를 사용하는 기업이 지원자에게 이를 알리도록 하는 법안이 발의됐다. 불합격한 지원자는 사람이 직접 재검토해 달라고 요청할 수 있다. 경제 단체들은 소규모 사업장의 비용 부담이 커질 것이라고 주장한다. 공청회는 내년 초 열릴 것으로 예상된다.',
  },
  {
    guid: 'sample-005',
    categorySlug: 'business',
    sourceName: 'TechCrunch',
    sourceUrl: 'https://example.com/news/quillstack-series-b',
    publishedAt: new Date('2026-12-14T12:00:00Z'),
    originalTitle: 'Quillstack raises $80M to help companies monitor their AI agents',
    originalSummary:
      'Quillstack has raised an $80 million Series B for its platform that tracks what AI agents do inside company systems. The software records each action and alerts teams to unusual behavior. The startup plans to use the money to expand its engineering team and open a European office.',
    translatedTitle: '퀼스택, 기업용 AI 에이전트 모니터링 사업에 8,000만 달러 투자 유치',
    translatedSummary:
      '퀼스택이 8,000만 달러 규모의 시리즈 B 투자를 유치했다. 이 회사는 기업 시스템 안에서 AI 에이전트가 하는 일을 추적하는 플랫폼을 운영한다. 소프트웨어는 모든 작업을 기록하고 이상 행동이 감지되면 담당 팀에 알린다. 투자금은 엔지니어링 팀 확대와 유럽 사무소 개설에 쓸 계획이다.',
  },
];

// 이미 있는 데이터는 건너뛰므로 여러 번 실행해도 안전하다
const insertedCategories = await db
  .insert(categories)
  .values(sampleCategories)
  .onConflictDoNothing()
  .returning({ id: categories.id });

const categoryRows = await db
  .select({ id: categories.id, slug: categories.slug })
  .from(categories);
const categoryIdBySlug = new Map(categoryRows.map(({ id, slug }) => [slug, id]));

const insertedArticles = await db
  .insert(articles)
  .values(
    sampleArticles.map(({ categorySlug, ...article }) => ({
      ...article,
      categoryId: categoryIdBySlug.get(categorySlug) ?? null,
    })),
  )
  .onConflictDoNothing()
  .returning({ id: articles.id });

console.log(`카테고리 ${insertedCategories.length}개, 기사 ${insertedArticles.length}개를 저장했습니다.`);
