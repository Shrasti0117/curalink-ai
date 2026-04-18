const DEFAULT_BASE_URL = 'http://localhost:5000';

function getBaseUrl() {
    return import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL;
}

export async function sendChatMessage({ message, context = {} }) {
    const response = await fetch(`${getBaseUrl()}/api/chat`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            message,
            context
        })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data?.error || 'Failed to fetch research summary');
    }

    return data;
}