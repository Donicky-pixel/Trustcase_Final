const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

interface FetchOptions extends RequestInit {
    data?: any;
}

export const apiClient = async <T = any>(
    endpoint: string,
    options: FetchOptions = {}
): Promise<T> => {
    const { data, headers: customHeaders, ...customConfig } = options;

    const config: RequestInit = {
        ...customConfig,
        headers: {
            "Content-Type": "application/json",
            ...customHeaders,
        },
    };

    if (data) {
        config.body = JSON.stringify(data);
    }

    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, config);

    if (!response.ok) {
        let errorMessage = "API 請求失敗";
        try {
            const errorData = await response.json();
            errorMessage = errorData.detail || errorData.message || errorMessage;
        } catch {
            errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
    }

    // Handle empty responses
    if (response.status === 204) {
        return {} as T;
    }

    try {
        return await response.json();
    } catch {
        return {} as T;
    }
};

export default apiClient;
