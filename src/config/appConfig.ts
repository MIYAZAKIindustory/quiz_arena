/** 画面UIの既定言語（ja | en | zh） */
export type DefaultUiLocale = "ja" | "en" | "zh" | "ms";

export const appConfig = {
  appName: "Quiz Arena",
  logoPath: "/images/logo.png",
  version: "0.1.0",
  /** 初回アクセス時の表示言語（ブラウザに保存後はその選択が優先） */
  defaultUiLocale: "en" as DefaultUiLocale,
  defaultAdminPin: "961112",
  defaultParticipationCode: "DEMO2026",
  defaultPrizeCount: 20,
  /** お問い合わせ（GitHub Issues 等に差し替え可） */
  contactUrl: "https://github.com/",
  contactLabel: "GitHub",
};
