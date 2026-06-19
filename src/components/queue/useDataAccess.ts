"use client";

import { useQuery } from "@tanstack/react-query";
import { Campaign } from "@/modules/campaigns/campaigns.types";

export function useDataAccess() {
  const {
    data: campaigns = [],
    isLoading,
    error,
  } = useQuery<Campaign[]>({
    queryKey: ["campaigns"],
    queryFn: () => fetch("/api/campaigns").then((r) => r.json()),
  });
  return { campaigns, isLoading, error };
}
