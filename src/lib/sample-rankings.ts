import type { RankingEntry } from "@/types";

const SAMPLE_NAMES = [
  "Tanaka Yuki",
  "Sato Hana",
  "Suzuki Ken",
  "Takahashi Mei",
  "Watanabe Ryo",
  "Ito Sora",
  "Yamamoto Aki",
  "Nakamura Taro",
  "Kobayashi Yui",
  "Kato Daiki",
  "Yoshida Mio",
  "Yamada Haru",
  "Sasaki Nao",
  "Matsumoto Kai",
  "Inoue Rina",
  "Kimura Shota",
  "Hayashi Emi",
  "Shimizu Yuta",
  "Yamazaki Nana",
  "Mori Riku",
  "Abe Yoko",
  "Ikeda Kenta",
  "Hashimoto Saki",
  "Yamashita Go",
  "Ishikawa Mika",
  "Maeda Jun",
  "Fujita Aya",
  "Ogawa Tetsu",
  "Goto Risa",
  "Okada Hiro",
];

const SAMPLE_AFFILIATIONS = [
  "Team Alpha",
  "Team Beta",
  "Team Gamma",
  "HQ",
  "Branch Office",
  "Guest",
];

/** 結果発表プレビュー用（30名） */
export function buildSampleRankings(count = 30): RankingEntry[] {
  return Array.from({ length: count }, (_, i) => {
    const rank = i + 1;
    const score = Math.max(0, 10 - Math.floor((rank - 1) / 3));
    const totalResponseTimeSeconds =
      Math.round((45 + rank * 2.17 + (rank % 5) * 1.3) * 100) / 100;

    return {
      rank,
      participantId: `sample-${rank}`,
      name: SAMPLE_NAMES[i % SAMPLE_NAMES.length],
      affiliation: SAMPLE_AFFILIATIONS[i % SAMPLE_AFFILIATIONS.length],
      score,
      totalResponseTimeSeconds,
    };
  });
}
