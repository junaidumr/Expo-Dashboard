import React, { useState } from 'react';
import { X, Send, Bell } from 'lucide-react';

const NotificationModal = ({ isOpen, onClose, onSend, selectedUser }) => {
    const [message, setMessage] = useState('');
    const [title, setTitle] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        await onSend({ title, message, userId: selectedUser?.uid, token: selectedUser?.expo_token });
        setLoading(false);
        setTitle('');
        setMessage('');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="glass-card w-full max-w-md p-6 m-4 animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                            <Bell size={20} />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">Send Notification</h3>
                            <p className="text-sm text-secondary">
                                To: {selectedUser?.displayName || 'Selected User'}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-secondary hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div>
                        <label className="block text-sm font-medium text-secondary mb-1">Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg px-4 py-2 text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                            placeholder="Notification Title"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-secondary mb-1">Message</label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg px-4 py-2 text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] min-h-[100px]"
                            placeholder="Type your message here..."
                            required
                        />
                    </div>

                    {selectedUser?.expo_token && (
                        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 mb-2">
                            <p className="text-xs text-green-400 font-medium mb-1">✓ Valid Expo Token</p>
                            <p className="text-xs text-secondary font-mono break-all">
                                {selectedUser.expo_token}
                            </p>
                        </div>
                    )}

                    {!selectedUser?.expo_token && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-2">
                            <p className="text-xs text-red-400 font-medium">⚠ No Expo Token</p>
                            <p className="text-xs text-secondary">This user doesn't have a push notification token.</p>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 mt-4">
                        <button type="button" onClick={onClose} className="btn btn-ghost" disabled={loading}>
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading || !selectedUser?.expo_token}
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send size={16} />
                                    Send Notification
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NotificationModal;
