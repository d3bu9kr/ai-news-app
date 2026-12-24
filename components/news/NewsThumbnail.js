"use client";

import { useState } from "react";

// 이미지를 불러오지 못하면 썸네일 없이 표시한다
export default function NewsThumbnail({ imageUrl }) {
  const [failed, setFailed] = useState(false);

  // 화면이 준비되기 전에 이미 실패한 이미지는 onError가 호출되지 않으므로 직접 확인한다
  const checkFailed = (image) => {
    if (image?.complete && image.naturalWidth === 0) setFailed(true);
  };

  if (failed) return null;

  return (
    // 외부 사이트의 이미지 도메인을 미리 알 수 없어 next/image 대신 img를 쓴다
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={checkFailed}
      src={imageUrl}
      alt=""
      onError={() => setFailed(true)}
      className="aspect-5/2 w-full object-cover object-[50%_30%]"
    />
  );
}
