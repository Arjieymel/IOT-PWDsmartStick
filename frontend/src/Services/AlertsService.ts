import AxiosInstance from "./AxiosInstance";

export interface Alert {
    id: number;
    device_id: number;
    type: string;
    message?: string | null;
    is_read?: boolean;
    created_at?: string;
    device?: {
        id: number;
        name?: string | null;
    };
}

export interface PaginatedAlertsResponse {
    alerts: {
        data: Alert[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

const AlertsService = {
    getAlerts: async (perPage = 20) => {
        return AxiosInstance.get<PaginatedAlertsResponse>("/alerts", {
            params: { per_page: perPage },
        });
    },

    markAsRead: async (alertId: number) => {
        return AxiosInstance.post(`/alerts/${alertId}/mark-read`);
    },
};

export default AlertsService;

