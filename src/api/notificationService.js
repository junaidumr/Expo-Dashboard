/**
 * Expo Push Notification Service
 * Handles sending push notifications to users via Expo Push API
 * Uses backend proxy to avoid CORS issues
 */

const NOTIFICATION_API_URL = '/api/send-notification';

/**
 * Validates if a token is a valid Expo push token
 * @param {string} token - The expo push token to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export const isValidExpoToken = (token) => {
    if (!token || typeof token !== 'string') return false;

    // Expo push tokens start with ExponentPushToken[ or ExpoPushToken[
    return token.startsWith('ExponentPushToken[') || token.startsWith('ExpoPushToken[');
};

/**
 * Sends a push notification to a single user
 * @param {Object} params - Notification parameters
 * @param {string} params.to - Expo push token
 * @param {string} params.title - Notification title
 * @param {string} params.body - Notification message body
 * @param {Object} params.data - Optional additional data
 * @returns {Promise<Object>} - Response from Expo API
 */
export const sendPushNotification = async ({ to, title, body, data = {} }) => {
    try {
        // Validate token
        if (!isValidExpoToken(to)) {
            throw new Error('Invalid Expo push token format');
        }

        // Prepare notification payload
        const payload = {
            to,
            title,
            body,
            data,
        };

        // Send to backend proxy (which forwards to Expo Push API)
        const response = await fetch(NOTIFICATION_API_URL, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const result = await response.json();

        // Check for errors in response
        if (result.data && result.data[0]) {
            const ticketData = result.data[0];

            if (ticketData.status === 'error') {
                throw new Error(ticketData.message || 'Failed to send notification');
            }

            return {
                success: true,
                ticket: ticketData,
                message: 'Notification sent successfully',
            };
        }

        throw new Error('Unexpected response from Expo API');
    } catch (error) {
        console.error('Error sending push notification:', error);
        return {
            success: false,
            error: error.message,
            message: `Failed to send notification: ${error.message}`,
        };
    }
};

/**
 * Sends push notifications to multiple users
 * @param {Array<Object>} notifications - Array of notification objects
 * @returns {Promise<Object>} - Results of all notifications
 */
export const sendBatchPushNotifications = async (notifications) => {
    try {
        // Validate all tokens
        const validNotifications = notifications.filter(notif =>
            isValidExpoToken(notif.to)
        );

        if (validNotifications.length === 0) {
            throw new Error('No valid Expo push tokens provided');
        }

        // Prepare batch payload
        const messages = validNotifications.map(({ to, title, body, data = {} }) => ({
            to,
            sound: 'default',
            title,
            body,
            data,
            priority: 'high',
            channelId: 'default',
        }));

        // Send batch to Expo Push API
        const response = await fetch(EXPO_PUSH_API_URL, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(messages),
        });

        const result = await response.json();

        // Process results
        const successful = [];
        const failed = [];

        if (result.data) {
            result.data.forEach((ticket, index) => {
                if (ticket.status === 'ok') {
                    successful.push({
                        token: validNotifications[index].to,
                        ticket,
                    });
                } else {
                    failed.push({
                        token: validNotifications[index].to,
                        error: ticket.message,
                    });
                }
            });
        }

        return {
            success: true,
            total: validNotifications.length,
            successful: successful.length,
            failed: failed.length,
            results: { successful, failed },
        };
    } catch (error) {
        console.error('Error sending batch notifications:', error);
        return {
            success: false,
            error: error.message,
            message: `Failed to send batch notifications: ${error.message}`,
        };
    }
};

export default {
    sendPushNotification,
    sendBatchPushNotifications,
    isValidExpoToken,
};
