
const EXPO_PUSH_API_URL = 'https://exp.host/--/api/v2/push/send';

async function testFetch() {
    const message = {
        to: 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]',
        sound: 'default',
        title: 'Test Notification',
        body: 'This is a test message',
        data: {},
        priority: 'high',
        channelId: 'default',
    };

    console.log('Sending request to:', EXPO_PUSH_API_URL);

    try {
        const response = await fetch(EXPO_PUSH_API_URL, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(message),
        });

        const result = await response.json();
        console.log('Result:', result);
    } catch (error) {
        console.error('Error:', error);
        console.error('Error message:', error.message);
        console.error('Error name:', error.name);
    }
}

testFetch();
