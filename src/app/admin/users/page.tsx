'use client';

import { useState, useEffect } from 'react';
import { getSupabaseClient } from '@/lib/supabase';
import { Users, Search, Shield, User, Phone, Mail, MoreVertical, CheckCircle } from 'lucide-react';
import { usePagination, Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'buyer' | 'seller' | 'inspector' | 'admin';
  joined: string;
  verified: boolean;
}

const roleColors: Record<string, string> = {
  admin: 'text-purple-700 bg-purple-50 border-purple-200',
  inspector: 'text-blue-700 bg-blue-50 border-blue-200',
  seller: 'text-orange-700 bg-orange-50 border-orange-200',
  buyer: 'text-green-700 bg-green-50 border-green-200',
};

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRecord['role']>('all');

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('profiles')
          .select('id, name, email, phone, role, is_verified, created_at')
          .order('created_at', { ascending: false });
        if (error) throw error;
        setUsers(
          (data ?? []).map((p: any) => ({
            id: p.id,
            name: p.name || 'User',
            email: p.email || '',
            phone: p.phone || '—',
            role: p.role,
            joined: p.created_at,
            verified: !!p.is_verified,
          }))
        );
      } catch (err) {
        console.error('Fetch users error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const pg = usePagination(filtered, 10, `${search}|${roleFilter}`);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#f0f5f0]">User Management</h1>
        <p className="text-gray-500 mt-1">View and manage all registered users</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {(['buyer', 'seller', 'inspector', 'admin'] as const).map(role => (
          <div key={role} className="slab border-gray-200 p-4">
            <p className="text-xs text-gray-500 capitalize mb-1">{role}s</p>
            <p className="text-2xl font-bold text-gray-900">
              {users.filter(u => u.role === role).length}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--mint)]"
          />
        </div>
        <Select
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value as typeof roleFilter)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--mint)]"
        >
          <option value="all">All Roles</option>
          <option value="buyer">Buyer</option>
          <option value="seller">Seller</option>
          <option value="inspector">Inspector</option>
          <option value="admin">Admin</option>
        </Select>
      </div>

      {/* User Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-5 py-3 font-semibold text-gray-600">User</th>
              <th className="text-left px-5 py-3 font-semibold text-gray-600 hidden md:table-cell">Contact</th>
              <th className="text-center px-5 py-3 font-semibold text-gray-600">Role</th>
              <th className="text-center px-5 py-3 font-semibold text-gray-600 hidden md:table-cell">Joined</th>
              <th className="text-center px-5 py-3 font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pg.pageItems.map(user => (
              <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                      {user.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-gray-900">{user.name}</span>
                        {user.verified && <CheckCircle className="w-3.5 h-3.5 text-green-500" />}
                      </div>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 hidden md:table-cell">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Phone className="w-3 h-3" />
                      {user.phone}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-center">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full border capitalize ${roleColors[user.role]}`}>
                    {user.role === 'admin' ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                    {user.role}
                  </span>
                </td>
                <td className="px-5 py-4 text-center hidden md:table-cell text-xs text-gray-500">
                  {new Date(user.joined).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-5 py-4 text-center">
                  <button className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>No users found</p>
          </div>
        )}
      </div>
      <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} from={pg.from} to={pg.to} onChange={pg.setPage} label="users" />
    </div>
  );
}

