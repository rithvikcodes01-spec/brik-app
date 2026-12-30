import { BountyDetail } from "@/components/BountyDetail";

export default async function BountyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BountyDetail id={id} />;
}
