# Push Notification Guide

## 🔔 Sending Notifications from Dashboard

Your dashboard now supports sending push notifications to users via their Expo tokens!

## How It Works

1. **Click the Bell Icon** next to any user in the dashboard
2. **Fill in the notification details**:
   - Title: The notification heading
   - Message: The notification body text
3. **Click "Send Notification"**
4. The notification will be sent to the user's device via Expo Push API

## Requirements

### For Users to Receive Notifications

Users must have:
- ✅ A valid Expo push token stored in the database
- ✅ An app built with Expo that supports push notifications
- ✅ Notification permissions granted on their device
- ✅ The app installed and configured for push notifications

### Expo Token Format

Valid Expo tokens look like:
```
ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]
```
or
```
ExpoPushToken[xxxxxxxxxxxxxxxxxxxxxx]
```

## Setting Up Expo Tokens

### In Your Mobile App

When a user signs up or logs in, send their Expo token to Supabase:

```javascript
import * as Notifications from 'expo-notifications';
import { supabase } from './supabaseClient';

// Get the Expo push token
async function registerForPushNotifications() {
  const { status } = await Notifications.requestPermissionsAsync();
  
  if (status !== 'granted') {
    alert('Failed to get push token for push notification!');
    return;
  }
  
  const token = (await Notifications.getExpoPushTokenAsync()).data;
  return token;
}

// During signup
async function signUpUser(email, password) {
  const expoToken = await registerForPushNotifications();
  
  const { data, error } = await supabase.auth.signUp({
    email: email,
    password: password,
    options: {
      data: {
        expo_token: expoToken  // Send token during signup
      }
    }
  });
}

// Or update for existing users
async function updateUserToken() {
  const expoToken = await registerForPushNotifications();
  const user = supabase.auth.getUser();
  
  await supabase
    .from('users')
    .update({ expo_token: expoToken })
    .eq('uid', user.id);
}
```

## Notification Features

### Current Features
- ✅ Send notifications to individual users
- ✅ Custom title and message
- ✅ Real-time validation of Expo tokens
- ✅ Loading states and error handling
- ✅ Success/failure feedback

### Notification Data
Each notification includes:
- **Title**: Your custom title
- **Body**: Your custom message
- **Sound**: Default notification sound
- **Priority**: High (ensures delivery)
- **Data**: User ID for tracking

## Troubleshooting

### "No Expo Token" Warning

**Problem**: User doesn't have a token in the database

**Solutions**:
1. Make sure your app sends the token during signup (see code above)
2. For existing users, update their token manually:
   ```sql
   SELECT public.update_user_expo_token('user-uuid', 'ExponentPushToken[xxx]');
   ```
3. Have the user log out and log back in with the updated app

### "Invalid Expo Push Token Format"

**Problem**: Token doesn't match the expected format

**Solutions**:
1. Verify the token starts with `ExponentPushToken[` or `ExpoPushToken[`
2. Check that you're using the latest Expo SDK
3. Regenerate the token using `Notifications.getExpoPushTokenAsync()`

### Notification Not Received

**Possible Causes**:
1. **App not running**: Expo notifications work best when app is in background/foreground
2. **Permissions denied**: User hasn't granted notification permissions
3. **Invalid token**: Token expired or invalid
4. **Network issues**: Check internet connection on both dashboard and device

**Debug Steps**:
1. Check browser console for errors
2. Verify the token is valid in the database
3. Test with Expo's push notification tool: https://expo.dev/notifications
4. Check device notification settings

### "Failed to Send Notification"

**Problem**: API request failed

**Solutions**:
1. Check browser console for detailed error message
2. Verify internet connection
3. Ensure token is valid
4. Try again after a few seconds

## Testing Notifications

### Using Expo Go App

1. Install Expo Go on your device
2. Run your app in Expo Go
3. Get the push token and add it to a test user in Supabase
4. Send a notification from the dashboard

### Using Development Build

1. Create a development build with `expo-notifications` configured
2. Install on device
3. Grant notification permissions
4. Test sending from dashboard

### Manual Testing with Expo API

You can test tokens directly using curl:

```bash
curl -H "Content-Type: application/json" \
     -X POST https://exp.host/--/api/v2/push/send \
     -d '{
       "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
       "title": "Test Notification",
       "body": "This is a test message"
     }'
```

## Best Practices

1. **Always validate tokens** before sending (the dashboard does this automatically)
2. **Keep messages concise** - notification space is limited
3. **Use meaningful titles** - helps users understand the notification
4. **Test thoroughly** before sending to all users
5. **Handle errors gracefully** - not all notifications will succeed
6. **Update tokens regularly** - tokens can expire or change

## Batch Notifications

The notification service supports batch sending (multiple users at once). To implement:

```javascript
import { sendBatchPushNotifications } from '../api/notificationService';

const notifications = users.map(user => ({
  to: user.expo_token,
  title: 'Announcement',
  body: 'Important message for all users',
  data: { userId: user.uid }
}));

const result = await sendBatchPushNotifications(notifications);
console.log(`Sent ${result.successful} notifications, ${result.failed} failed`);
```

## API Reference

### `sendPushNotification(params)`

Sends a notification to a single user.

**Parameters**:
- `to` (string): Expo push token
- `title` (string): Notification title
- `body` (string): Notification message
- `data` (object): Optional additional data

**Returns**: Promise with success status and ticket info

### `sendBatchPushNotifications(notifications)`

Sends notifications to multiple users.

**Parameters**:
- `notifications` (array): Array of notification objects

**Returns**: Promise with batch results

### `isValidExpoToken(token)`

Validates an Expo push token format.

**Parameters**:
- `token` (string): Token to validate

**Returns**: Boolean

## Resources

- [Expo Push Notifications Docs](https://docs.expo.dev/push-notifications/overview/)
- [Expo Push API](https://docs.expo.dev/push-notifications/sending-notifications/)
- [Test Notifications Tool](https://expo.dev/notifications)
- [Expo Notifications SDK](https://docs.expo.dev/versions/latest/sdk/notifications/)

---

**Need help?** Check the Expo documentation or test your tokens using their online tool!
