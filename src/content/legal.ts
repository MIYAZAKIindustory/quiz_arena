import type { DocSection } from "@/components/DocPage";
import type { UiLocale } from "@/lib/ui-locale";

type LegalDoc = { title: string; sections: DocSection[] };

export const termsOfService: Record<UiLocale, LegalDoc> = {
  ja: {
    title: "利用規約",
    sections: [
      {
        paragraphs: [
          "本利用規約（以下「本規約」）は、Quiz Arena（以下「本サービス」）の利用条件を定めるものです。本サービスを利用した時点で、本規約に同意したものとみなします。",
          "本サービスは GitHub 等で公開される静的サイトとして提供される場合があり、クイズデータの保存はお使いの端末へのエクスポート／インポートにより行われます。リアルタイム参加機能を利用する場合は、別途お使いの環境でアプリを実行する必要がある場合があります。",
        ],
      },
      {
        heading: "1. 免責・責任の制限",
        paragraphs: [
          "本サービスは「現状有姿」で提供されます。運営者（本サービスの公開者）は、本サービスの正確性、完全性、有用性、特定目的への適合性について、いかなる保証も行いません。",
          "運営者は、本サービスの利用または利用不能により生じた、いかなる直接・間接・付随・特別・結果的損害（データ消失、イベント中止、機会損失、逸失利益、名誉毀損、個人情報の漏えい等を含みますがこれらに限りません）についても、法令で認められる最大限の範囲で、一切の責任を負いません。",
          "クイズの内容、正誤、著作権、個人情報の取扱い、会場での安全配慮、景品・懸賞に関する法令遵守その他、イベントの企画・運営に関する一切の責任は、本サービスを利用してイベントを行う利用者（主催者）が負うものとします。",
        ],
      },
      {
        heading: "2. 広告について",
        paragraphs: [
          "運営者は、将来、本サービス上に第三者の広告を表示することがあります。広告内容は広告主の責任であり、運営者は広告の商品・サービスを推奨するものではありません。広告のクリック・取引等に起因する損害について、運営者は責任を負いません。",
        ],
      },
      {
        heading: "3. 禁止事項",
        list: [
          "法令または公序良俗に反するクイズ・イベントへの利用",
          "他者の権利（著作権、肖像権、プライバシー等）を侵害する内容の登録",
          "本サービスの運営を妨害する行為、リバースエンジニアリングの試み",
          "虚偽の個人情報の収集、迷惑行為、差別的・違法な内容の配信",
        ],
      },
      {
        heading: "4. 規約の変更・終了",
        paragraphs: [
          "運営者は、本規約を随時変更できるものとします。変更後の規約は、本サービス上に掲示した時点から効力を生じます。",
          "運営者は、事前の通知なく本サービスの全部または一部を終了・変更できるものとし、これにより利用者に生じた損害について責任を負いません。",
        ],
      },
      {
        heading: "5. 準拠法",
        paragraphs: [
          "本規約は日本法を準拠法とします。本サービスに関して紛争が生じた場合、運営者の所在地を管轄する裁判所を第一審の専属的合意管轄とします（運営者が個人の場合は、民事訴訟法に従います）。",
        ],
      },
    ],
  },
  en: {
    title: "Terms of Service",
    sections: [
      {
        paragraphs: [
          "These Terms of Service (\"Terms\") govern your use of Quiz Arena (the \"Service\"). By using the Service, you agree to these Terms.",
          "The Service may be offered as a static site (e.g. on GitHub Pages). Quiz data may be stored only on your device via export/import. Real-time participation may require running the app in your own environment separately.",
        ],
      },
      {
        heading: "1. Disclaimer & limitation of liability",
        paragraphs: [
          "The Service is provided \"as is\" without warranties of any kind. The operator (publisher of the Service) disclaims all warranties regarding accuracy, completeness, fitness for a particular purpose, or availability.",
          "To the maximum extent permitted by law, the operator shall not be liable for any direct, indirect, incidental, special, consequential, or punitive damages arising from use or inability to use the Service, including data loss, event cancellation, loss of profits, privacy incidents, or reputational harm.",
          "Organizers who run events using the Service are solely responsible for quiz content, correctness, intellectual property, personal data handling, safety, prizes/lotteries, and compliance with applicable laws.",
        ],
      },
      {
        heading: "2. Advertising",
        paragraphs: [
          "The operator may display third-party advertisements on the Service in the future. Ad content is the advertiser's responsibility. The operator does not endorse advertised products or services and is not liable for transactions or damages arising from ads.",
        ],
      },
      {
        heading: "3. Prohibited conduct",
        list: [
          "Using the Service for unlawful or offensive events or content",
          "Infringing others' rights (copyright, privacy, publicity, etc.)",
          "Interfering with the Service or attempting reverse engineering",
          "Collecting false personal data, harassment, discriminatory or illegal content",
        ],
      },
      {
        heading: "4. Changes & termination",
        paragraphs: [
          "The operator may modify these Terms at any time. Updated Terms take effect when posted on the Service.",
          "The operator may change or discontinue the Service without notice and shall not be liable for resulting damages.",
        ],
      },
      {
        heading: "5. Governing law",
        paragraphs: [
          "These Terms are governed by the laws of Japan. Disputes shall be subject to the exclusive jurisdiction of the courts having jurisdiction over the operator's location, unless otherwise required by mandatory law.",
        ],
      },
    ],
  },
  zh: {
    title: "使用条款",
    sections: [
      {
        paragraphs: [
          "本使用条款（以下简称「本条款」）适用于 Quiz Arena（以下简称「本服务」）的使用。使用本服务即视为同意本条款。",
          "本服务可能以静态网站形式（如 GitHub Pages）提供。问答数据通过导出/导入保存在您的设备上。实时参与功能可能需要在您自己的环境中另行运行应用。",
        ],
      },
      {
        heading: "1. 免责声明与责任限制",
        paragraphs: [
          "本服务按「现状」提供。运营者（本服务发布者）不对准确性、完整性、适用性等作任何保证。",
          "在法律允许的最大范围内，运营者对因使用或无法使用本服务而产生的任何直接、间接、附带、特殊、后果性损害（包括数据丢失、活动中止、利润损失、隐私事件、名誉损害等）不承担任何责任。",
          "使用本服务举办活动的组织者自行承担问答内容、正误、知识产权、个人信息处理、安全、奖品/抽奖及法律法规遵守等全部责任。",
        ],
      },
      {
        heading: "2. 广告",
        paragraphs: [
          "运营者将来可能在本服务上展示第三方广告。广告内容由广告主负责，运营者不对广告产品或服务作背书，不对因广告点击或交易产生的损害承担责任。",
        ],
      },
      {
        heading: "3. 禁止行为",
        list: [
          "将本服务用于违法或违反公序良俗的活动或内容",
          "侵犯他人权利（著作权、肖像权、隐私权等）",
          "妨碍服务运营或试图逆向工程",
          "收集虚假个人信息、骚扰、歧视性或违法内容",
        ],
      },
      {
        heading: "4. 变更与终止",
        paragraphs: [
          "运营者可随时修改本条款，修改后的条款自在本服务上公布之日起生效。",
          "运营者可不经通知变更或终止全部或部分服务，对因此给用户造成的损害不承担责任。",
        ],
      },
      {
        heading: "5. 准据法",
        paragraphs: [
          "本条款以日本法为准据法。因本服务产生的争议，由运营者所在地有管辖权的法院专属管辖（强制性法律另有规定的除外）。",
        ],
      },
    ],
  },
  ms: {
    title: "Terma perkhidmatan",
    sections: [
      {
        paragraphs: [
          "Terma perkhidmatan ini (\"Terma\") terpakai kepada penggunaan Quiz Arena (\"Perkhidmatan\"). Menggunakan Perkhidmatan bermakna anda bersetuju dengan Terma ini.",
          "Perkhidmatan mungkin disediakan sebagai laman statik. Data kuiz disimpan melalui eksport/import pada peranti anda. Fungsi sertai masa nyata mungkin memerlukan apl dijalankan dalam persekitaran anda.",
        ],
      },
      {
        heading: "1. Penafian & had liabiliti",
        paragraphs: [
          "Perkhidmatan disediakan \"seadanya\". Pengendali tidak menjamin ketepatan, kelengkapan, atau kesesuaian untuk tujuan tertentu.",
          "Setakat yang dibenarkan undang-undang, pengendali tidak bertanggungjawab atas sebarang kerosakan langsung atau tidak langsung akibat penggunaan atau ketidakupayaan menggunakan Perkhidmatan.",
          "Penganjur acara bertanggungjawab ke atas kandungan kuiz, ketepatan, harta intelek, data peribadi, keselamatan, dan pematuhan undang-undang hadiah.",
        ],
      },
      {
        heading: "2. Iklan",
        paragraphs: [
          "Pengendali mungkin memaparkan iklan pihak ketiga pada masa hadapan. Kandungan iklan adalah tanggungjawab pengiklan. Pengendali tidak menyokong produk yang diiklankan dan tidak bertanggungjawab atas transaksi daripada iklan.",
        ],
      },
      {
        heading: "3. Kelakuan dilarang",
        list: [
          "Menggunakan Perkhidmatan untuk acara atau kandungan yang menyalahi undang-undang atau tidak senonoh",
          "Melanggar hak orang lain (hak cipta, privasi, publisiti, dll.)",
          "Mengganggu Perkhidmatan atau mencuba kejuruteraan terbalik",
          "Mengumpul data peribadi palsu, gangguan, atau kandungan diskriminasi atau haram",
        ],
      },
      {
        heading: "4. Perubahan & penamatan",
        paragraphs: [
          "Pengendali boleh mengubah Terma ini pada bila-bila masa. Terma yang dikemas kini berkuat kuasa apabila disiarkan pada Perkhidmatan.",
          "Pengendali boleh menukar atau menghentikan Perkhidmatan tanpa notis dan tidak bertanggungjawab atas kerosakan yang timbul.",
        ],
      },
      {
        heading: "5. Undang-undang terpakai",
        paragraphs: [
          "Terma ini ditadbir oleh undang-undang Jepun. Pertikaian tertakluk kepada bidang kuasa eksklusif mahkamah di lokasi pengendali, melainkan undang-undang mandatori menentukan sebaliknya.",
        ],
      },
    ],
  },
};

export const privacyPolicy: Record<UiLocale, LegalDoc> = {
  ja: {
    title: "プライバシーポリシー",
    sections: [
      {
        paragraphs: [
          "本プライバシーポリシーは、Quiz Arena（以下「本サービス」）における情報の取扱いについて説明します。運営者は、本サービスの提供者として、以下のとおり個人情報等を取り扱います。",
        ],
      },
      {
        heading: "1. 運営者の責任範囲",
        paragraphs: [
          "本サービスは、主催者が独自にイベントを運営するためのツールです。参加者の氏名・所属・回答内容等は、主催者が端末・ブラウザ・自己管理のサーバー上で処理される場合があり、運営者は主催者によるデータ取扱いについて責任を負いません。",
          "運営者は、本サービスの提供に伴い、利用者の端末に保存されるエクスポートファイルの内容、または GitHub Pages 等のホスティング事業者のログについて、原則として収集・保管しません（ホスティング事業者のポリシーは各事業者に従います）。",
        ],
      },
      {
        heading: "2. 将来の広告・解析",
        paragraphs: [
          "将来、本サービス上に広告を表示する場合、広告配信事業者が Cookie 等を用いて情報を収集することがあります。その場合も、運営者は当該事業者の行為について責任を負いません。主催者・参加者は各事業者のポリシーを確認してください。",
        ],
      },
      {
        heading: "3. 免責",
        paragraphs: [
          "運営者は、本ポリシーまたは本サービスに関連して生じた損害について、利用規約に定めるところにより、一切の責任を負いません。個人情報の適切な取扱いは、イベント主催者の義務とします。",
        ],
      },
      {
        heading: "4. お問い合わせ",
        paragraphs: [
          "本ポリシーに関するお問い合わせは、メニューの「お問い合わせ」に記載の連絡先までご連絡ください。",
        ],
      },
    ],
  },
  en: {
    title: "Privacy Policy",
    sections: [
      {
        paragraphs: [
          "This Privacy Policy explains how information is handled in Quiz Arena (the \"Service\"). The operator handles information as described below.",
        ],
      },
      {
        heading: "1. Scope of operator responsibility",
        paragraphs: [
          "The Service is a tool for organizers to run their own events. Participant names, affiliations, answers, etc. may be processed on the organizer's devices, browsers, or self-hosted servers. The operator is not responsible for organizers' data practices.",
          "The operator generally does not collect or store export files on users' devices or hosting access logs (e.g. GitHub Pages), except as required by hosting providers' policies.",
        ],
      },
      {
        heading: "2. Future ads & analytics",
        paragraphs: [
          "If ads are shown in the future, ad networks may use cookies or similar technologies. The operator is not liable for third-party collection. Organizers and participants should review those providers' policies.",
        ],
      },
      {
        heading: "3. Disclaimer",
        paragraphs: [
          "The operator disclaims all liability for damages related to this Policy or the Service, as set forth in the Terms of Service. Proper handling of personal data is the organizer's obligation.",
        ],
      },
      {
        heading: "4. Contact",
        paragraphs: [
          "For questions about this Policy, use the contact method listed under \"Contact\" in the menu.",
        ],
      },
    ],
  },
  zh: {
    title: "隐私政策",
    sections: [
      {
        paragraphs: [
          "本隐私政策说明 Quiz Arena（以下简称「本服务」）中的信息处理方式。",
        ],
      },
      {
        heading: "1. 运营者责任范围",
        paragraphs: [
          "本服务是供组织者自行举办活动的工具。参与者的姓名、单位、回答等可能在组织者的设备、浏览器或自管服务器上处理，运营者对组织者的数据处理不承担责任。",
          "运营者原则上不收集或保存用户设备上的导出文件内容或托管访问日志（如 GitHub Pages），托管方的政策以其自身规定为准。",
        ],
      },
      {
        heading: "2. 未来广告与分析",
        paragraphs: [
          "若将来展示广告，广告商可能使用 Cookie 等技术收集信息。运营者不对第三方行为负责。组织者与参与者应查阅相关服务商政策。",
        ],
      },
      {
        heading: "3. 免责",
        paragraphs: [
          "运营者就本政策或本服务相关损害的责任免除，以使用条款为准。个人信息的妥善处理是活动组织者的义务。",
        ],
      },
      {
        heading: "4. 联系",
        paragraphs: [
          "有关本政策的咨询，请通过菜单中「联系」所载方式联系。",
        ],
      },
    ],
  },
  ms: {
    title: "Dasar privasi",
    sections: [
      {
        paragraphs: [
          "Dasar privasi ini menerangkan cara maklumat dikendalikan dalam Quiz Arena (\"Perkhidmatan\").",
        ],
      },
      {
        heading: "1. Skop tanggungjawab pengendali",
        paragraphs: [
          "Perkhidmatan ialah alat untuk penganjur menjalankan acara sendiri. Nama, organisasi, dan jawapan peserta mungkin diproses pada peranti, pelayar, atau pelayan penganjur. Pengendali tidak bertanggungjawab atas amalan data penganjur.",
          "Pengendali secara amnya tidak mengumpul atau menyimpan fail eksport pada peranti pengguna atau log akses hosting, kecuali sebagaimana dasar penyedia hosting.",
        ],
      },
      {
        heading: "2. Iklan & analitik masa depan",
        paragraphs: [
          "Jika iklan dipaparkan pada masa hadapan, rangkaian iklan mungkin menggunakan kuki. Pengendali tidak bertanggungjawab atas pengumpulan pihak ketiga. Penganjur dan peserta harus menyemak dasar penyedia tersebut.",
        ],
      },
      {
        heading: "3. Penafian",
        paragraphs: [
          "Pengendali menafikan semua liabiliti bagi kerosakan berkaitan Dasar ini atau Perkhidmatan, seperti yang dinyatakan dalam Terma perkhidmatan. Pengendalian data peribadi yang betul adalah kewajipan penganjur.",
        ],
      },
      {
        heading: "4. Hubungi",
        paragraphs: [
          "Untuk soalan tentang Dasar ini, gunakan kaedah hubungan yang disenaraikan di bawah \"Hubungi\" dalam menu.",
        ],
      },
    ],
  },
};
