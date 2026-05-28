import { redirect } from "next/navigation";

/** 旧URL互換: クイズ編集へ */
export default function AdminLoginPage() {
  redirect("/admin/quiz");
}
