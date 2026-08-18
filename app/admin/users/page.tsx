'use client';

import React, { useState, useEffect } from 'react';
import { getAllUsers, updateUserRole } from '@/lib/services/adminService';
import { UserProfile, UserRole } from '@/types/user';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getAllUsers()
      .then((items) => setUsers(items))
      .finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    setUpdatingId(userId);
    try {
      await updateUserRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (e) {
      console.warn("Failed to update role:", e);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      const matchName = u.fullName?.toLowerCase().includes(q);
      const matchEmail = u.email?.toLowerCase().includes(q);
      if (!matchName && !matchEmail) return false;
    }
    return true;
  });

  if (loading) {
    return <LoadingState message="Loading users directory..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
          Users & Accounts Directory
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
          Manage registered attendees, event organizers, and platform administrators.
        </p>
      </div>

      {/* Filter bar */}
      <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="w-full sm:w-96 relative flex items-center">
          <span className="material-symbols-outlined absolute left-3.5 text-outline text-xl pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by full name or email address..."
            className="w-full pl-11 pr-4 py-2.5 text-xs text-on-surface bg-surface-container rounded-xl outline-none focus:ring-2 focus:ring-primary/20 border border-outline-variant/40"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {['all', 'attendee', 'organizer', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize whitespace-nowrap transition-all ${
                roleFilter === r
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {r} ({r === 'all' ? users.length : users.filter((u) => u.role === r).length})
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-surface-variant text-outline uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-bold">User</th>
                <th className="pb-3 font-bold">City</th>
                <th className="pb-3 font-bold">Current Role</th>
                <th className="pb-3 font-bold">Joined</th>
                <th className="pb-3 font-bold text-right">Assign Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {filtered.map((userItem) => (
                <tr key={userItem.id} className="hover:bg-surface-container/50 transition-colors">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-fixed text-primary flex items-center justify-center font-bold text-xs uppercase shrink-0">
                        {userItem.fullName?.[0] || userItem.email?.[0] || 'U'}
                      </div>
                      <div>
                        <p className="font-bold text-on-surface">{userItem.fullName || 'Unnamed'}</p>
                        <p className="text-[11px] text-outline">{userItem.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-on-surface-variant">{userItem.city || 'Pakistan'}</td>
                  <td className="py-4 pr-4">
                    <Badge
                      variant={
                        userItem.role === 'admin'
                          ? 'error'
                          : userItem.role === 'organizer'
                          ? 'primary'
                          : 'neutral'
                      }
                      size="sm"
                      className="capitalize"
                    >
                      {userItem.role}
                    </Badge>
                  </td>
                  <td className="py-4 pr-4 text-outline text-[11px]">
                    {new Date(userItem.createdAt || Date.now()).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="py-4 text-right">
                    <select
                      value={userItem.role}
                      disabled={updatingId === userItem.id}
                      onChange={(e) => handleRoleChange(userItem.id, e.target.value as UserRole)}
                      className="text-xs bg-surface-container border border-outline-variant/40 rounded-lg px-2.5 py-1 text-on-surface font-semibold outline-none cursor-pointer"
                    >
                      <option value="attendee">Attendee</option>
                      <option value="organizer">Organizer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
