import { useQuery, useQueryClient } from 'react-query'
import { getAllUsers, toggleUserStatus } from '../../utils/api'
import { formatDate } from '../../utils/helpers'
import toast from 'react-hot-toast'
import { FiSearch, FiToggleLeft, FiToggleRight } from 'react-icons/fi'
import { useState } from 'react'

// Re-use helper from api but export directly
const fetchUsers = () => getAllUsers().then(r => r.data)

const AdminUsers = () => {
  const qc = useQueryClient()
  const { data: users, isLoading } = useQuery('adminUsers', fetchUsers)
  const [search, setSearch] = useState('')

  const handleToggle = async (user) => {
    if (!window.confirm(`${user.isActive ? 'Deactivate' : 'Activate'} "${user.name}"?`)) return
    try {
      await toggleUserStatus(user._id)
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`)
      qc.invalidateQueries('adminUsers')
    } catch { toast.error('Action failed') }
  }

  const displayed = search
    ? users?.filter(u =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
      )
    : users

  const totalAdmins    = users?.filter(u => u.role === 'admin').length || 0
  const totalCustomers = users?.filter(u => u.role === 'user').length  || 0
  const totalActive    = users?.filter(u => u.isActive).length         || 0

  return (
    <div className="p-6">
      <h1 className="text-2xl font-display font-semibold text-dark mb-6">Users</h1>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Users',    value: users?.length || 0,  color: 'bg-blue-50 text-blue-700' },
          { label: 'Customers',      value: totalCustomers,       color: 'bg-green-50 text-green-700' },
          { label: 'Active',         value: totalActive,          color: 'bg-purple-50 text-purple-700' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`rounded-2xl p-5 ${color}`}>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm mt-1 opacity-80">{label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-5 max-w-sm">
        <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          className="input-field pl-10 text-sm" placeholder="Search by name or email..." />
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['User','Email','Role','Joined','Status','Action'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading && [...Array(6)].map((_,i) => (
                <tr key={i} className="animate-pulse">
                  {[1,2,3,4,5,6].map(j => (
                    <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-24" /></td>
                  ))}
                </tr>
              ))}
              {displayed?.map(user => (
                <tr key={user._id} className="hover:bg-gray-50 transition">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-dark">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-gray-500">{user.email}</td>
                  <td className="px-5 py-4">
                    <span className={`badge text-xs capitalize ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {user.role === 'admin' ? '👑 Admin' : 'Customer'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-500 text-xs">{formatDate(user.createdAt)}</td>
                  <td className="px-5 py-4">
                    <span className={`badge text-xs ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {user.role !== 'admin' && (
                      <button onClick={() => handleToggle(user)}
                        className={`flex items-center gap-1.5 text-xs font-medium transition ${
                          user.isActive ? 'text-red-400 hover:text-red-600' : 'text-green-500 hover:text-green-700'
                        }`}>
                        {user.isActive
                          ? <><FiToggleLeft size={16} /> Deactivate</>
                          : <><FiToggleRight size={16} /> Activate</>
                        }
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isLoading && !displayed?.length && (
          <div className="text-center py-12 text-gray-400">No users found</div>
        )}
      </div>
    </div>
  )
}

export default AdminUsers
