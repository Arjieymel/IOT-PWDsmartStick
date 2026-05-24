import AxiosInstance from "./AxiosInstance";

export interface Device {
    id: number;
    name?: string | null;
    battery_level?: number;
    is_online?: boolean;
    last_sync_at?: string | null;
}

export interface PaginatedDevicesResponse {
    devices: {
        data: Device[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

const DevicesService = {
    getDevices: async (perPage = 20) => {
        return AxiosInstance.get<PaginatedDevicesResponse>("/devices", {
            params: { per_page: perPage },
        });
    },

    ingestDeviceUpdate: async (deviceId: number, data: any) => {
        // scaffold endpoint (admin-only) - accepts query params or request body later
        return AxiosInstance.get(`/devices/${deviceId}/ingest`, { params: data });
    },

    createDevice: async (data: any) => {
        return AxiosInstance.post("/devices", data);
    },

    updateDevice: async (deviceId: number, data: any) => {
        return AxiosInstance.put(`/devices/${deviceId}`, data);
    },

    deleteDevice: async (deviceId: number) => {
        return AxiosInstance.delete(`/devices/${deviceId}`);
    },
};

export default DevicesService;

