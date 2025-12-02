import React from 'react';
import { MoreVertical, Mail, Phone, Calendar, Bell, Trash2 } from 'lucide-react';

const UserTable = ({ users, onNotify, onDelete }) => {
    return (
        <div className="table-container glass-card">
            <table>
                <thead>
                    <tr>
                        <th>User Info</th>
                        <th>Contact</th>
                        <th>Providers</th>
                        <th>Provider Type</th>
                        <th>Created At</th>
                        <th>Last Sign In</th>
                        <th>Expo Token & Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user) => (
                        <tr key={user.uid}>
                            <td>
                                <div className="flex items-center gap-3">
                                    <div className="avatar bg-gradient-to-br from-indigo-500 to-purple-600 ring-2 ring-white/10">
                                        {user.displayName ? user.displayName[0].toUpperCase() : 'U'}
                                    </div>
                                    <div>
                                        <div className="font-medium">{user.displayName || 'Unknown User'}</div>
                                        <div className="text-xs text-secondary">UID: {user.uid ? user.uid.substring(0, 8) : '???'}...</div>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <div className="flex flex-col gap-1 text-sm">
                                    <div className="flex items-center gap-2 text-secondary">
                                        <Mail size={14} /> {user.email}
                                    </div>
                                    {user.phone && (
                                        <div className="flex items-center gap-2 text-secondary">
                                            <Phone size={14} /> {user.phone}
                                        </div>
                                    )}
                                </div>
                            </td>
                            <td>
                                <div className="flex gap-1">
                                    {Array.isArray(user.providers) && user.providers.map((p, i) => (
                                        <span key={i} className="px-2 py-1 rounded-md bg-[var(--bg-secondary)] text-xs border border-[var(--border-color)]">
                                            {p}
                                        </span>
                                    ))}
                                    {(!user.providers || user.providers.length === 0) && (
                                        <span className="text-xs text-secondary italic">No providers</span>
                                    )}
                                </div>
                            </td>
                            <td>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${user.providerType === 'email'
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                    : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                                    }`}>
                                    {user.providerType}
                                </span>
                            </td>
                            <td className="text-sm text-secondary">
                                <div className="flex items-center gap-2">
                                    <Calendar size={14} />
                                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                </div>
                            </td>
                            <td className="text-sm text-secondary">
                                {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                            </td>
                            <td>
                                <div className="flex flex-col gap-2">
                                    {user.expo_token ? (
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono bg-green-500/10 text-green-400 px-2 py-1 rounded border border-green-500/20 break-all">
                                                {user.expo_token}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-xs text-secondary italic">No token</span>
                                    )}
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => onNotify && onNotify(user)}
                                            className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"
                                            title="Send Notification"
                                            disabled={!user.expo_token}
                                        >
                                            <Bell size={16} />
                                        </button>
                                        <button
                                            onClick={() => onDelete && onDelete(user)}
                                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                                            title="Delete User"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default UserTable;
