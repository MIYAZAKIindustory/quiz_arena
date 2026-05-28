import { redirect } from "next/navigation";

/** 言語はクイズ構成ごとに基本設定で編集します */
export default function AdminLanguagesPage() {
  redirect("/admin/quiz");
}
