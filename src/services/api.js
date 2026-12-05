const API_URL = import.meta.env.VITE_API_URL;

// Reusable function for communicating with our backend
export const apiRequest = async (endpoint, options = {}) => {
    const token = localStorage.getItem('savorToken');

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers
        }
    });

    const data = await response.json();

    // Return the backend response or show its error message
    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
};