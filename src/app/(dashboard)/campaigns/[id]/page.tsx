import { CampaignDetailsView } from "@/components/campaigns/CampaignDetailsView";

export default function CampaignDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  return <CampaignDetailsView campaignId={params.id} />;
}
