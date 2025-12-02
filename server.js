import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

// Expo Push API URL
const EXPO_PUSH_API_URL = 'https://exp.host/--/api/v2/push/send';

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Notification server is running' });
});

// Send notification endpoint
app.post('/api/send-notification', async (req, res) => {
    try {
        const { to, title, body, data } = req.body;

        console.log('📤 Sending notification:', { to, title, body });

        // Validate required fields
        if (!to || !title || !body) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: to, title, body'
            });
        }

        // Prepare notification payload
        const message = {
            to,
            sound: 'default',
            title,
            body,
            data: data || {},
            priority: 'high',
            channelId: 'default',
        };

        // Forward request to Expo Push API
        // Using node-fetch dynamically imported
        const fetch = (await import('node-fetch')).default;

        const response = await fetch(EXPO_PUSH_API_URL, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(message),
        });

        const result = await response.json();

        console.log('📥 Expo API response:', result);

        // Handle Expo API response
        // Expo can return either:
        // - Single: { data: { status: 'ok', id: '...' } }
        // - Batch: { data: [{ status: 'ok', id: '...' }, ...] }

        if (result.data) {
            // Handle single notification response (object)
            if (result.data.status) {
                const ticketData = result.data;

                if (ticketData.status === 'error') {
                    console.error('❌ Expo API error:', ticketData.message);
                    return res.status(400).json({
                        success: false,
                        error: ticketData.message || 'Failed to send notification',
                        ticket: ticketData
                    });
                }

                console.log('✅ Notification sent successfully');
                return res.json({
                    success: true,
                    ticket: ticketData,
                    message: 'Notification sent successfully',
                });
            }

            // Handle batch notification response (array)
            if (Array.isArray(result.data) && result.data[0]) {
                const ticketData = result.data[0];

                if (ticketData.status === 'error') {
                    console.error('❌ Expo API error:', ticketData.message);
                    return res.status(400).json({
                        success: false,
                        error: ticketData.message || 'Failed to send notification',
                        ticket: ticketData
                    });
                }

                console.log('✅ Notification sent successfully');
                return res.json({
                    success: true,
                    ticket: ticketData,
                    message: 'Notification sent successfully',
                });
            }
        }

        // Handle top-level errors (e.g. invalid JSON, invalid push token format)
        if (result.errors) {
            console.error('❌ Expo API top-level errors:', result.errors);
            return res.status(400).json({
                success: false,
                error: result.errors[0]?.message || 'Expo API returned errors',
                errors: result.errors
            });
        }

        console.error('❌ Unexpected response from Expo API:', JSON.stringify(result, null, 2));
        return res.status(500).json({
            success: false,
            error: 'Unexpected response from Expo API',
            rawResponse: result
        });

    } catch (error) {
        console.error('❌ Error sending notification:', error);
        console.error('Stack trace:', error.stack);
        return res.status(500).json({
            success: false,
            error: error.message,
            message: `Failed to send notification: ${error.message}`,
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Notification server running on http://localhost:${PORT}`);
    console.log(`📡 Ready to proxy requests to Expo Push API`);
});
