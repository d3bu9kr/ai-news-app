// 카테고리 입력 검사와 색상 지정 (화면과 서버가 함께 사용한다)

// 이름은 Claude 프롬프트에 들어가므로 짧게 제한한다
export const MAX_NAME = 30;
export const MAX_SLUG = 50;

// lib/claude/processor.js가 '카테고리 없음'으로 쓰는 값
const RESERVED_SLUGS = ['none'];

// 입력을 정리하고 검사한다 ({ category } 또는 { error }를 반환)
export function parseCategory(input) {
  const { name, slug, color } = input ?? {};
  if (![name, slug, color].every((value) => typeof value === 'string')) {
    return { error: '이름, 슬러그, 색상을 모두 입력해 주세요.' };
  }

  const category = {
    name: name.replace(/\s+/g, ' ').trim(),
    slug: slug.trim().toLowerCase(),
    color: color.toUpperCase(),
  };

  if (!category.name) return { error: '이름을 입력해 주세요.' };
  if (category.name.length > MAX_NAME) {
    return { error: `이름은 ${MAX_NAME}자까지 입력할 수 있습니다.` };
  }
  if (!category.slug) return { error: '슬러그를 입력해 주세요.' };
  if (category.slug.length > MAX_SLUG) {
    return { error: `슬러그는 ${MAX_SLUG}자까지 입력할 수 있습니다.` };
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(category.slug)) {
    return {
      error: '슬러그는 영문 소문자와 숫자로 쓰고, 단어 사이에만 하이픈(-)을 넣어 주세요.',
    };
  }
  if (RESERVED_SLUGS.includes(category.slug)) {
    return { error: `'${category.slug}'은(는) 슬러그로 쓸 수 없습니다.` };
  }
  if (!/^#[0-9A-F]{6}$/.test(category.color)) {
    return { error: '색상 코드가 올바르지 않습니다.' };
  }
  return { category };
}

// 흰 배경에서 글자로 읽을 수 있는 최소 명암비
const MIN_CONTRAST = 3;

function hslToHex(hue, saturation, lightness) {
  const channel = (offset) => {
    const k = (offset + hue / 30) % 12;
    const amount = saturation * Math.min(lightness, 1 - lightness);
    const value = lightness - amount * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}

// #RRGGBB를 밝기에 비례하는 RGB 값(0~1)으로 바꾼다
function toLinearRgb(hex) {
  return [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
}

function getContrastOnWhite(hex) {
  const [r, g, b] = toLinearRgb(hex);
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

// 두 점의 거리가 사람이 느끼는 색 차이와 비슷한 OKLab 좌표로 바꾼다
function toOklab(hex) {
  const [r, g, b] = toLinearRgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

// 자동 지정할 색상 후보 (색조 5도 간격, 명도 3단계)
const candidates = [0.3, 0.42, 0.54]
  .flatMap((lightness) =>
    Array.from({ length: 72 }, (_, index) => hslToHex(index * 5, 0.75, lightness)),
  )
  .filter((hex) => getContrastOnWhite(hex) >= MIN_CONTRAST)
  .map((hex) => ({ hex, lab: toOklab(hex) }));

// 이미 쓰는 색들과 가장 많이 달라 보이는 색을 고른다
export function pickCategoryColor(usedColors) {
  const usedLabs = usedColors.map(toOklab);
  let best = { hex: candidates[0].hex, distance: -1 };

  for (const { hex, lab } of candidates) {
    const distance = Math.min(
      ...usedLabs.map((used) => Math.hypot(...lab.map((value, i) => value - used[i]))),
    );
    if (distance > best.distance) best = { hex, distance };
  }
  return best.hex;
}
