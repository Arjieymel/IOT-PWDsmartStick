import AxiosInstance from "./AxiosInstance";

import type { UserLog } from "../interfaces/UserLogInterface";

export interface PaginatedLogsResponse {
    logs: {
        data: UserLog[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

const LogsService = {
    getUserLogs: async (perPage = 20) => {
        const response = await AxiosInstance.get<PaginatedLogsResponse>("/logs", {
            params: { per_page: perPage },
        });

        // Helpful debug when logs appear empty.
        // eslint-disable-next-line no-console
        console.log('[LogsService] /api/logs response', response.data);


        return response;
    },
};

export default LogsService;


