"use client";

import { useEffect } from "react";
import { useClerk } from "@clerk/nextjs";

// 회원가입도 같은 모달 안에서 처리한다
const signInOptions = { withSignUp: true };

export default function LoginModal() {
  const { loaded, openSignIn } = useClerk();

  // 접속하면 로그인 모달을 자동으로 연다
  useEffect(() => {
    if (loaded) openSignIn(signInOptions);
  }, [loaded, openSignIn]);

  // 모달을 닫은 경우 다시 열기 위한 버튼
  return (
    <button
      type="button"
      disabled={!loaded}
      onClick={() => openSignIn(signInOptions)}
      className="cursor-pointer rounded-lg bg-gray-900 px-6 py-3 font-medium text-white transition-colors hover:bg-gray-700 disabled:cursor-wait dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300 disabled:opacity-50"
    >
      로그인
    </button>
  );
}
