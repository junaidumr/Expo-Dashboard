
async function triggerNotification() {
    try {
        const response = await fetch('http://localhost:3001/api/send-notification', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                to: 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]',
                title: 'Test',
                body: 'Test Body',
                data: { test: true }
            }),
        });

        const result = await response.json();
        console.log('Response status:', response.status);
        console.log('Response body:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('Error triggering notification:', error);
    }
}

triggerNotification();
