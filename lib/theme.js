// 선택한 테마를 저장하는 localStorage 키
export const THEME_STORAGE_KEY = "theme";

// 화면을 그리기 전에 <html>에 dark 클래스를 붙이는 스크립트 (새로고침할 때 깜박이지 않게 한다)
// 저장된 선택이 없으면 운영체제 설정을 따른다
export const themeInitScript = `(function () {
  try {
    var theme = localStorage.getItem("${THEME_STORAGE_KEY}");
    var isDark = theme ? theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    if (isDark) document.documentElement.classList.add("dark");
  } catch (error) {}
})();`;
