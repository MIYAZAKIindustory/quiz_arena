import { JoinPageShell } from "./JoinPageShell";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function JoinPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{
    ui?: string;
    error?: string;
    name?: string;
    affiliation?: string;
  }>;
}) {
  const { sessionId } = await params;
  const sp = await searchParams;

  return (
    <JoinPageShell
      sessionId={sessionId}
      ui={sp.ui}
      error={sp.error}
      name={sp.name}
      affiliation={sp.affiliation}
    />
  );
}
