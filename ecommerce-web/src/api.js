import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api',
    headers: { Accept: 'application/json' },
});

let activeRequests = 0;
const listeners = new Set();

const notify = () => {
    const busy = activeRequests > 0;
    listeners.forEach((fn) => fn(busy));
};

export function subscribeApiLoading(listener) {
    listeners.add(listener);
    listener(activeRequests > 0);
    return () => listeners.delete(listener);
}

api.interceptors.request.use(
    (config) => {
        activeRequests += 1;
        notify();
        const token = localStorage.getItem('token');
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    },
    (error) => {
        activeRequests = Math.max(0, activeRequests - 1);
        notify();
        return Promise.reject(error);
    },
);

api.interceptors.response.use(
    (response) => {
        activeRequests = Math.max(0, activeRequests - 1);
        notify();
        return response;
    },
    (error) => {
        activeRequests = Math.max(0, activeRequests - 1);
        notify();
        return Promise.reject(error);
    },
);

export default api;
