import { redirect } from "next/navigation";

export default function HostStartPage() {
  redirect("/admin/quiz");
}
