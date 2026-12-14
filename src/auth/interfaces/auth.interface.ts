export interface AuthenticatedRequest {
    user: {
        id: number;
        login: string;
    };
}