"use client";

import React, { useState, useEffect } from 'react';
import UserTable from '../components/UserTable';
import { Users } from 'lucide-react';
import NotificationModal from '../components/NotificationModal';
import { supabase } from '../supabaseClient';

const Dashboard = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [notificationModalOpen, setNotificationModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    useEffect(() => {
        loadUsers();

        // Subscribe to real-time changes
        const subscription = supabase
            .channel('users-channel')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'users' },
                () => {
                    loadUsers();
                }
            )
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .order('createdAt', { ascending: false });

            if (error) {
                console.error("Error loading users from Supabase:", error);
            } else {
                setUsers(data || []);
            }
        } catch (error) {
            console.error("Error loading users:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (user) => {
        if (!confirm(`Are you sure you want to delete ${user.displayName || user.email}?`)) return;

        try {
            const { error } = await supabase
                .from('users')
                .delete()
                .eq('uid', user.uid);

            if (error) {
                console.error("Error deleting user:", error);
                alert("Failed to delete user");
            } else {
                setUsers(users.filter(u => u.uid !== user.uid));
                alert("User deleted successfully");
            }
        } catch (error) {
            console.error("Error deleting user:", error);
            alert("Failed to delete user");
        }
    };

    const handleNotifyUser = (user) => {
        setSelectedUser(user);
        setNotificationModalOpen(true);
    };

    const handleSendNotification = async (notificationData) => {
        const { title, message, token } = notificationData;

        if (!token) {
            alert('❌ Cannot send notification: User has no expo token');
            setNotificationModalOpen(false);
            return;
        }

        try {
            // Import and use the notification service
            const { sendPushNotification } = await import('../api/notificationService');

            const result = await sendPushNotification({
                to: token,
                title: title,
                body: message,
                data: { userId: selectedUser?.uid },
            });

            if (result.success) {
                alert(`✅ Notification sent successfully to ${selectedUser?.displayName || selectedUser?.email}!`);
                setNotificationModalOpen(false);
            } else {
                alert(`❌ Failed to send notification: ${result.error}`);
            }
        } catch (error) {
            console.error('Error sending notification:', error);
            alert(`❌ Error sending notification: ${error.message}`);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        Welcome Back
                    </h1>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card p-6 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Users size={48} />
                    </div>
                    <h3 className="text-secondary text-sm font-medium mb-2">Total Users</h3>
                    <p className="text-4xl font-bold text-white">{users.length}</p>
                    <div className="text-green-400 text-sm mt-2 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        <span>Live Data</span>
                    </div>
                </div>
            </div>

            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold">User Database</h3>
                </div>

                <UserTable
                    users={users}
                    onDelete={handleDeleteUser}
                    onNotify={handleNotifyUser}
                />

                {loading && (
                    <div className="text-center py-8 text-secondary animate-pulse">
                        Loading users...
                    </div>
                )}

                {!loading && users.length === 0 && (
                    <div className="text-center py-8 text-secondary">
                        No users found.
                    </div>
                )}
            </div>

            <NotificationModal
                isOpen={notificationModalOpen}
                onClose={() => setNotificationModalOpen(false)}
                onSend={handleSendNotification}
                selectedUser={selectedUser}
            />
        </div>
    );
};

export default Dashboard;
