# Supabase Dashboard Setup Guide

This guide will help you connect your dashboard to Supabase to display users from your application.

## ✅ What's Already Done

1. **Supabase Client**: Your dashboard is now configured to use Supabase
2. **Environment Variables**: Your `.env` file has the correct Supabase URL and API key
3. **Dashboard Component**: Updated to fetch users directly from Supabase
4. **Real-time Updates**: Dashboard will automatically update when users are added/removed
5. **Delete Functionality**: Users can be deleted directly from the dashboard

## 🔧 Setup Steps

### Step 1: Choose Your Setup Path

**For New Installations:**
- If you haven't run the SQL setup yet, skip to Step 2 and use `supabase_setup.sql`

**For Existing Installations:**
- If you already have the `users` table, run the migration script instead:
  1. Go to your Supabase project: https://prqdhteuhelmrssohtwx.supabase.co
  2. Navigate to **SQL Editor** in the left sidebar
  3. Click **New Query**
  4. Copy and paste the entire contents of `migration_add_expo_token.sql` file
  5. Click **Run** to execute the migration
  6. Skip to Step 3

### Step 2: Run the SQL Setup in Supabase (New Installations Only)

1. Go to your Supabase project: https://prqdhteuhelmrssohtwx.supabase.co
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy and paste the entire contents of `supabase_setup.sql` file
5. Click **Run** to execute the SQL

This will:
- Create a `public.users` table with `expo_token` support
- Set up Row Level Security (RLS) policies
- Create a trigger to automatically add new users to the table
- Backfill any existing users from `auth.users`

### Step 2: Verify the Table

1. In Supabase, go to **Table Editor**
2. You should see a new table called `users`
3. Check if your existing users are there (from the backfill)

### Step 3: Test Your Dashboard

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Open your dashboard in the browser (usually http://localhost:5173)

3. You should now see your Supabase users displayed in the table!

## 📊 What Data is Displayed

The dashboard shows the following user information:
- **UID**: Unique user identifier
- **Display Name**: User's full name (if available)
- **Email**: User's email address
- **Phone**: User's phone number (if available)
- **Providers**: Authentication providers used (e.g., email, google)
- **Provider Type**: Primary authentication method
- **Created At**: When the user account was created
- **Last Sign In At**: When the user last logged in
- **Expo Token**: Push notification token (if provided by your app during signup)

## 🔄 Real-time Updates

Your dashboard is configured with real-time subscriptions. This means:
- When a new user signs up in your application, they'll appear automatically
- When a user is deleted, they'll be removed from the dashboard
- No need to refresh the page!

## 🗑️ Delete Users

You can delete users directly from the dashboard:
1. Click the red trash icon next to any user
2. Confirm the deletion
3. The user will be removed from both the dashboard and Supabase

> **Note**: Deleting from the `public.users` table will also delete the user from `auth.users` due to the CASCADE constraint.

## 🔔 Send Notifications

The notification button is ready to use. You can implement notification logic in the `handleSendNotification` function in `Dashboard.jsx`.

## 🔒 Security Notes

- The current RLS policy allows everyone to read user profiles
- If you want to restrict access to authenticated users only, update the policy in Supabase:
  ```sql
  drop policy "Public profiles are viewable by everyone." on public.users;
  
  create policy "Profiles are viewable by authenticated users."
    on public.users for select
    using ( auth.role() = 'authenticated' );
  ```

## 🐛 Troubleshooting

### Users not showing up?
1. Check browser console for errors
2. Verify your `.env` file has the correct Supabase credentials
3. Make sure you ran the SQL setup script
4. Check if users exist in Supabase Table Editor

### Real-time not working?
1. Ensure Realtime is enabled for the `users` table in Supabase
2. Go to **Database** → **Replication** and enable it for the `users` table

### Delete not working?
1. Check RLS policies in Supabase
2. You may need to add a DELETE policy:
   ```sql
   create policy "Users can be deleted by authenticated users."
     on public.users for delete
     using ( auth.role() = 'authenticated' );
   ```

### Expo Token not showing?
1. The expo_token is captured from `raw_user_meta_data` during signup
2. Make sure your app sends the `expo_token` in the user metadata when signing up:
   ```javascript
   // Example: When signing up a user
   const { data, error } = await supabase.auth.signUp({
     email: 'user@example.com',
     password: 'password',
     options: {
       data: {
         expo_token: 'ExponentPushToken[xxxxxxxxxxxxxx]'
       }
     }
   });
   ```
3. For existing users, you can update their token using the provided function:
   ```sql
   SELECT public.update_user_expo_token('user-uuid-here', 'ExponentPushToken[xxx]');
   ```

## 📝 Next Steps

1. Customize the notification functionality
2. Add more user management features
3. Implement user search and filtering
4. Add pagination for large user lists

---

**Need help?** Check the Supabase documentation: https://supabase.com/docs
