import { ClerkProvider } from "@clerk/nextjs";
import { koKR } from "@clerk/localizations";
import { Geist, Geist_Mono } from "next/font/google";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "AI 뉴스 수집기",
  description: "해외 AI 뉴스를 한국어로 요약해 보여주는 서비스",
};

// Clerk 컴포넌트도 globals.css의 변수를 따라 다크/라이트 모드에 맞춘다
const clerkAppearance = {
  variables: {
    colorPrimary: "#2563eb",
    colorBackground: "var(--clerk-background)",
    colorForeground: "var(--clerk-foreground)",
    colorMutedForeground: "var(--clerk-muted-foreground)",
    colorNeutral: "var(--clerk-neutral)",
    colorInput: "var(--clerk-input)",
    colorInputForeground: "var(--clerk-foreground)",
  },
};

export default function RootLayout({ children }) {
  return (
    // 스크립트가 dark 클래스를 미리 붙이므로 서버 HTML과 달라도 경고하지 않는다
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ClerkProvider
          localization={koKR}
          afterSignOutUrl="/"
          appearance={clerkAppearance}
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
