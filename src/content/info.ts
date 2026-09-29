import type { DocSection } from "@/components/DocPage";
import { appConfig } from "@/config/appConfig";
import type { UiLocale } from "@/lib/ui-locale";

type InfoDoc = { title: string; sections: DocSection[] };

export const helpDoc: Record<UiLocale, InfoDoc> = {
  ja: {
    title: "使い方",
    sections: [
      {
        heading: "1. クイズを作成する",
        paragraphs: [
          "トップ（クイズ編集）で構成を作成し、問題と言語を入力します。作業内容はブラウザに自動保存されます。",
          "「エクスポート」で JSON ファイルに保存しておくと、別の PC や再インストール後も同じ構成を復元できます。",
        ],
      },
      {
        heading: "2. インポートする",
        paragraphs: [
          "以前エクスポートしたファイルを「インポート」で読み込みます。既存の構成は置き換えられるため、必要なら先にエクスポートでバックアップしてください。",
        ],
      },
      {
        heading: "3. イベント当日（インターネット参加）",
        paragraphs: [
          "ターミナルで npm run online を実行します（Cloudflare トンネルで公開 URL が作られ、QR に反映されます）。会場の Wi‑Fi がなくても、参加者はスマホのモバイル回線から参加できます。",
          "編集画面は http://localhost:3000 のまま、「このクイズを開始する」で司会画面を開きます。メインモニターに QR を映してください。",
          "画面上部の「インターネット参加」が緑になっていることを確認してから開始してください。GitHub Pages のみでは開催できません。",
        ],
      },
    ],
  },
  en: {
    title: "How to use",
    sections: [
      {
        heading: "1. Create a quiz",
        paragraphs: [
          "On the quiz editor, create a set, add questions and languages. Work is auto-saved in your browser.",
          "Use Export to save a JSON file for backup or transfer to another PC.",
        ],
      },
      {
        heading: "2. Import",
        paragraphs: [
          "Use Import to load a previously exported file. This replaces existing sets—export first if you need a backup.",
        ],
      },
      {
        heading: "3. Event day (internet join)",
        paragraphs: [
          "Run npm run online on the host PC. A public URL is created for the QR; participants can use mobile data (no shared Wi‑Fi).",
          "Keep using http://localhost:3000 for editing, then Start this quiz. Show the QR on the main display.",
          "Confirm the Internet join banner is green before you start. Static GitHub Pages alone cannot host live sessions.",
        ],
      },
    ],
  },
  zh: {
    title: "使用方法",
    sections: [
      {
        heading: "1. 创建问答",
        paragraphs: [
          "在问答编辑页创建构成并输入题目与语言。内容会自动保存在浏览器中。",
          "使用「导出」保存为 JSON 文件，可在其他电脑或重装后恢复。",
        ],
      },
      {
        heading: "2. 导入",
        paragraphs: [
          "通过「导入」读取此前导出的文件。将替换现有构成，请先导出备份。",
        ],
      },
      {
        heading: "3. 活动当天（互联网参加）",
        paragraphs: [
          "在主办电脑上运行 npm run online。将生成公开 URL 用于二维码，参与者可用手机流量参加（无需同一 Wi‑Fi）。",
          "编辑仍用 http://localhost:3000，点击「开始此问答」打开司会窗口，在主显示器显示二维码。",
          "开始前请确认「互联网参加」为绿色。仅 GitHub Pages 无法举办实时活动。",
        ],
      },
    ],
  },
  ms: {
    title: "Cara guna",
    sections: [
      {
        heading: "1. Cipta kuiz",
        paragraphs: [
          "Pada editor kuiz, cipta set, tambah soalan dan bahasa. Kerja disimpan automatik dalam pelayar.",
          "Gunakan Eksport untuk simpan fail JSON sebagai sandaran atau pindah ke PC lain.",
        ],
      },
      {
        heading: "2. Import",
        paragraphs: [
          "Gunakan Import untuk muat fail yang dieksport sebelum ini. Ini menggantikan set sedia ada — eksport dahulu jika perlukan sandaran.",
        ],
      },
      {
        heading: "3. Hari acara (sertai internet)",
        paragraphs: [
          "Jalankan npm run online pada PC pengacara. URL awam dibuat untuk QR; peserta boleh guna data mudah alih (tiada Wi‑Fi bersama).",
          "Terus guna http://localhost:3000 untuk edit, kemudian Mula kuiz ini. Paparkan QR pada skrin utama.",
          "Pastikan sepanduk Sertai internet hijau sebelum mula. GitHub Pages sahaja tidak boleh mengacara sesi langsung.",
        ],
      },
    ],
  },
};

export const contactDoc: Record<UiLocale, InfoDoc> = {
  ja: {
    title: "お問い合わせ",
    sections: [
      {
        paragraphs: [
          `Quiz Arena に関するお問い合わせは、下記までご連絡ください。イベント運営中のトラブル（参加できない、表示がずれる等）は、まず「使い方」「動作環境」をご確認ください。`,
          `連絡先: ${appConfig.contactLabel} — ${appConfig.contactUrl}`,
          "※ 本サービスは個人または有志により提供される場合があり、サポートの返信には時間がかかることがあります。",
        ],
      },
    ],
  },
  en: {
    title: "Contact",
    sections: [
      {
        paragraphs: [
          "For questions about Quiz Arena, contact:",
          `${appConfig.contactLabel}: ${appConfig.contactUrl}`,
          "Support may take time to respond. For event issues, see How to use and System requirements first.",
        ],
      },
    ],
  },
  zh: {
    title: "联系",
    sections: [
      {
        paragraphs: [
          "有关 Quiz Arena 的咨询请联系：",
          `${appConfig.contactLabel}: ${appConfig.contactUrl}`,
          "回复可能需要时间。活动中故障请先查看「使用方法」「运行环境」。",
        ],
      },
    ],
  },
  ms: {
    title: "Hubungi",
    sections: [
      {
        paragraphs: [
          "Untuk pertanyaan tentang Quiz Arena, hubungi:",
          `${appConfig.contactLabel}: ${appConfig.contactUrl}`,
          "Sokongan mungkin mengambil masa untuk membalas. Untuk isu acara, lihat Cara guna dan Keperluan sistem dahulu.",
        ],
      },
    ],
  },
};

export const requirementsDoc: Record<UiLocale, InfoDoc> = {
  ja: {
    title: "動作環境",
    sections: [
      {
        heading: "ブラウザ",
        list: [
          "Chrome / Safari / Edge の最新版を推奨",
          "参加者のスマホでも同様のモダンブラウザ",
        ],
      },
      {
        heading: "ネットワーク（リアルタイム開催時）",
        list: [
          "推奨: npm run online（主催 PC はインターネット接続、参加者はモバイル回線可・同一 Wi‑Fi 不要）",
          "主催 PC のブラウザは localhost で可。QR はトンネルまたは Vercel 等の公開 URL を使用",
          "GitHub Pages は静的配信のみのため開催不可",
        ],
      },
      {
        heading: "データ保存",
        list: [
          "クイズ構成: ブラウザのローカル保存 + エクスポート JSON",
          "セッション・回答: ローカル実行時のみサーバー側に保持（静的ホスティングでは不可）",
        ],
      },
    ],
  },
  en: {
    title: "System requirements",
    sections: [
      {
        heading: "Browsers",
        list: [
          "Latest Chrome / Safari / Edge recommended",
          "Modern mobile browsers for participants",
        ],
      },
      {
        heading: "Network (live events)",
        list: [
          "Recommended: npm run online — host PC online; phones may use mobile data (no shared Wi‑Fi)",
          "Host browser can stay on localhost; QR uses the tunnel or deployed public URL",
          "GitHub Pages alone cannot run live sessions",
        ],
      },
      {
        heading: "Data",
        list: [
          "Quiz sets: browser storage + exported JSON",
          "Sessions & answers: only when running the app locally (not on static hosting alone)",
        ],
      },
    ],
  },
  zh: {
    title: "运行环境",
    sections: [
      {
        heading: "浏览器",
        list: ["推荐最新版 Chrome / Safari / Edge", "参与者手机使用现代浏览器"],
      },
      {
        heading: "网络（实时活动）",
        list: [
          "推荐 npm run online：主办电脑联网即可，参与者可用手机流量（无需同一 Wi‑Fi）",
          "主办浏览器可用 localhost；二维码使用隧道或部署的公开 URL",
          "仅 GitHub Pages 无法举办实时活动",
        ],
      },
      {
        heading: "数据",
        list: [
          "问答构成：浏览器本地 + 导出 JSON",
          "场次与回答：仅本地运行应用时保存在服务端",
        ],
      },
    ],
  },
  ms: {
    title: "Keperluan sistem",
    sections: [
      {
        heading: "Pelayar",
        list: [
          "Chrome / Safari / Edge terkini disyorkan",
          "Pelayar mudah alih moden untuk peserta",
        ],
      },
      {
        heading: "Rangkaian (acara langsung)",
        list: [
          "Disyorkan: npm run online — PC pengacara dalam talian; telefon boleh guna data mudah alih (tiada Wi‑Fi bersama)",
          "Pelayar pengacara boleh kekal di localhost; QR menggunakan terowong atau URL awam yang di-deploy",
          "GitHub Pages sahaja tidak boleh menjalankan sesi langsung",
        ],
      },
      {
        heading: "Data",
        list: [
          "Set kuiz: storan pelayar + JSON dieksport",
          "Sesi & jawapan: hanya apabila apl dijalankan secara tempatan",
        ],
      },
    ],
  },
};

export const aboutDoc: Record<UiLocale, InfoDoc> = {
  ja: {
    title: "このアプリについて",
    sections: [
      {
        paragraphs: [
          `${appConfig.appName} は、メインモニターと参加者のスマートフォンで行うリアルタイム参加型クイズのための Web アプリです。`,
          "クイズ構成の編集・多言語表示・司会操作・ランキング表示などをサポートします。",
          "ホスティングを持たず GitHub 等で公開する想定のため、構成データはエクスポート／インポートで管理します。",
        ],
      },
      {
        heading: "バージョン",
        paragraphs: [`${appConfig.version}`],
      },
    ],
  },
  en: {
    title: "About this app",
    sections: [
      {
        paragraphs: [
          `${appConfig.appName} is a web app for live quizzes on a main display and participants' phones.`,
          "It supports multi-language quizzes, host controls, and rankings.",
          "Designed for static hosting (e.g. GitHub Pages); quiz data is managed via export/import.",
        ],
      },
      { heading: "Version", paragraphs: [`${appConfig.version}`] },
    ],
  },
  zh: {
    title: "关于本应用",
    sections: [
      {
        paragraphs: [
          `${appConfig.appName} 是用于主显示器与参与者手机同步的实时问答 Web 应用。`,
          "支持多语言、司会操作与排名。",
          "面向静态托管（如 GitHub Pages），问答数据通过导出/导入管理。",
        ],
      },
      { heading: "版本", paragraphs: [`${appConfig.version}`] },
    ],
  },
  ms: {
    title: "Perihal apl ini",
    sections: [
      {
        paragraphs: [
          `${appConfig.appName} ialah apl web untuk kuiz langsung pada skrin utama dan telefon peserta.`,
          "Ia menyokong kuiz pelbagai bahasa, kawalan pengacara, dan kedudukan.",
          "Direka untuk hosting statik (cth. GitHub Pages); data kuiz diurus melalui eksport/import.",
        ],
      },
      { heading: "Versi", paragraphs: [`${appConfig.version}`] },
    ],
  },
};

export const changelogDoc: Record<UiLocale, InfoDoc> = {
  ja: {
    title: "バージョン履歴",
    sections: [
      {
        heading: `v${appConfig.version}`,
        list: [
          "クイズ構成のエクスポート／インポート（JSON）",
          "クイズごとの言語設定（最大5言語）",
          "利用規約・プライバシーポリシー（3言語）",
          "司会画面レイアウト刷新",
          "参加者の回答時間を端末表示開始基準で計測",
        ],
      },
    ],
  },
  en: {
    title: "Changelog",
    sections: [
      {
        heading: `v${appConfig.version}`,
        list: [
          "Quiz export/import (JSON)",
          "Per-quiz languages (up to 5)",
          "Terms & Privacy (JA/EN/ZH)",
          "Host UI redesign",
          "Answer time from device display start",
        ],
      },
    ],
  },
  zh: {
    title: "版本历史",
    sections: [
      {
        heading: `v${appConfig.version}`,
        list: [
          "问答构成导出/导入（JSON）",
          "每套问答语言（最多5种）",
          "使用条款与隐私政策（日英中）",
          "司会界面更新",
          "按设备显示开始时间计回答时间",
        ],
      },
    ],
  },
  ms: {
    title: "Log perubahan",
    sections: [
      {
        heading: `v${appConfig.version}`,
        list: [
          "Eksport/import kuiz (JSON)",
          "Bahasa setiap kuiz (sehingga 5)",
          "Terma & Privasi (JA/EN/ZH/MS)",
          "Reka bentuk semula UI pengacara",
          "Masa jawapan dari mula paparan peranti",
        ],
      },
    ],
  },
};
