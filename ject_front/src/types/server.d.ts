

export interface Server {
    id: number;
    name: string;
    url: string;
    open_date: string;
    rating: string;
    status: boolean;
    description: Record<string, any>;
}