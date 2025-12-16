import type { Server } from "../types/server";

const BASE_URL = 'http://example.com';

export async function fetchServers(): Promise<Server[]> {
    const res = await fetch(`${BASE_URL}/api/servers`);

    if (!res.ok) {
        throw new Error('Failed to fetch servers');
    }
    
    return res.json();
}