import { SignIn } from "@clerk/nextjs";

export const metadata = {
  title: "로그인 | AI 뉴스 수집기",
};

// 평소 로그인은 첫 화면의 모달에서 처리한다.
// 이 페이지는 Google 인증 후 돌아와 로그인/회원가입을 마무리하는 데 필요하다.
export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <SignIn withSignUp />
    </main>
  );
}
