"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { subscribeToRealtime } from "@/modules/realtime/realtime.client";

export function useRealtimeSubscription(campaignId?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubscribe = subscribeToRealtime({
      campaignId,
      onEvent: (event) => {
        if (event.type === "campaign.status_changed") {
          queryClient.invalidateQueries({ queryKey: ["campaigns"] });
          queryClient.invalidateQueries({
            queryKey: ["campaign", event.campaignId],
          });
          queryClient.invalidateQueries({
            queryKey: ["review", event.campaignId],
          });
          return;
        }

        queryClient.invalidateQueries({
          queryKey: ["campaign", event.campaignId],
        });
        queryClient.invalidateQueries({ queryKey: ["review", event.campaignId] });
      },
    });

    return unsubscribe;
  }, [campaignId, queryClient]);
}
