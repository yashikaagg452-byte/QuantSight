import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useGetApiKey() {
  const { actor, isFetching } = useActor();
  return useQuery<string>({
    queryKey: ["apiKey"],
    queryFn: async () => {
      if (!actor) return "";
      return actor.getApiKey();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetApiKey() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (key: string) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.setApiKey(key);
    },
    onSuccess: (_data, key) => {
      queryClient.setQueryData(["apiKey"], key);
    },
  });
}

export function useFetchStockData() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (ticker: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.fetchStockData(ticker.toUpperCase());
    },
  });
}
