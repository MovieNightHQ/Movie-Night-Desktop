import { useCallback, useEffect } from "react";
import { type MaintenanceStatus } from "@/services/configService";
import { useAppConfigStore } from "@/store/useAppConfigStore";

export function useMaintenanceStatus() {
  const config = useAppConfigStore((state) => state.config);
  const isLoading = useAppConfigStore((state) => state.isLoading);
  const isLoaded = useAppConfigStore((state) => state.isLoaded);
  const fetchConfig = useAppConfigStore((state) => state.fetchConfig);

  const checkMaintenance = useCallback(async () => {
    await fetchConfig();
  }, [fetchConfig]);

  useEffect(() => {
    if (!isLoaded && !isLoading) {
      void fetchConfig();
    }
  }, [isLoaded, isLoading, fetchConfig]);

  const maintenance: MaintenanceStatus = {
    isMaintenance: Boolean(config.maintenance.forceStop),
    message: config.maintenance.message,
  };

  return {
    maintenance,
    checkMaintenance,
    config,
    isLoading,
  };
}
