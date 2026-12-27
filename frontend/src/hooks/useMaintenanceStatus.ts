import { useCallback, useEffect, useState } from "react";
import AppConfig, { type MaintenanceStatus } from "@/services/configService";

export function useMaintenanceStatus() {
  const [maintenance, setMaintenance] = useState<MaintenanceStatus>({
    isMaintenance: false,
    message: "",
  });

  const checkMaintenance = useCallback(async () => {
    const status = await AppConfig();
    if (status) {
      setMaintenance(status);
    }
  }, []);

  useEffect(() => {
    checkMaintenance();
  }, [checkMaintenance]);

  return { maintenance, checkMaintenance };
}
