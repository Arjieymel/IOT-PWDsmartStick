export interface UserLog {
    id: number;
    user_id: number;
    activity: string;
    timestamp: string;
    // Included only when backend uses with('user') for admin table
    user?: {
        id?: number;
        name?: string;
        email?: string;
        role?: string;
    };
}





