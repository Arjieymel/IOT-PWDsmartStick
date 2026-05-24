import AxiosInstance from "./AxiosInstance";

export interface LocationPoint {
    id: number;
    device_id: number;
    latitude: number;
    longitude: number;
    synced_at?: string | null;
}

export interface PaginatedLocationsResponse {
    locations: {
        data: LocationPoint[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

const LocationsService = {
    getByDevice: async (deviceId: number, perPage = 50) => {
        return AxiosInstance.get<PaginatedLocationsResponse>(
            `/locations/by-device/${deviceId}`,
            { params: { per_page: perPage } },
        );
    },
};

export default LocationsService;

