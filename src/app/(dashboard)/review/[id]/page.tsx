import { ReviewReportView } from "@/components/review/ReviewReportView";

export default function ReviewPage({ params }: { params: { id: string } }) {
  return <ReviewReportView campaignId={params.id} />;
}
