import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { updateProfile } from '../utils/api'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiPhone, FiEdit2, FiSave } from 'react-icons/fi'

const ProfilePage = () => {
  const { user, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '',
    phone: user?.phone || '', password: '', confirm: '',
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (form.password && form.password !== form.confirm)
      return toast.error('Passwords do not match')
    setLoading(true)
    try {
      const payload = { name: form.name, email: form.email, phone: form.phone }
      if (form.password) payload.password = form.password
      const { data } = await updateProfile(payload)
      updateUser(data)
      setEditing(false)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-custom section-padding max-w-2xl">
      <h1 className="text-3xl font-display font-semibold text-dark mb-8">My Profile</h1>

      {/* Avatar */}
      <div className="flex items-center gap-5 mb-8 bg-white border border-gray-100 rounded-2xl p-6">
        <div className="w-20 h-20 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-3xl font-display font-bold">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-semibold text-dark">{user?.name}</h2>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <span className={`mt-1 inline-block text-xs px-2 py-0.5 rounded-full font-medium ${
            user?.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'
          }`}>
            {user?.role === 'admin' ? '👑 Admin' : '✓ Customer'}
          </span>
        </div>
      </div>

      {/* Edit Form */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-lg">Personal Details</h2>
          {!editing
            ? <button onClick={() => setEditing(true)}
                className="flex items-center gap-1.5 text-sm text-primary-600 hover:underline">
                <FiEdit2 size={14} /> Edit
              </button>
            : <button onClick={() => setEditing(false)} className="text-sm text-gray-400 hover:text-gray-600">
                Cancel
              </button>
          }
        </div>

        <div className="space-y-4">
          {[
            { key: 'name',  label: 'Full Name',    icon: FiUser,  type: 'text' },
            { key: 'email', label: 'Email Address', icon: FiMail,  type: 'email' },
            { key: 'phone', label: 'Phone Number',  icon: FiPhone, type: 'tel' },
          ].map(({ key, label, icon: Icon, type }) => (
            <div key={key}>
              <label className="text-xs font-medium text-gray-500 block mb-1">{label}</label>
              <div className="relative">
                <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={type} value={form[key]}
                  onChange={e => set(key, e.target.value)}
                  disabled={!editing}
                  className={`input-field pl-10 ${!editing ? 'bg-gray-50 cursor-default' : ''}`} />
              </div>
            </div>
          ))}

          {editing && (
            <>
              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs text-gray-400 mb-3">Leave blank to keep current password</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500 block mb-1">New Password</label>
                    <input type="password" placeholder="••••••••"
                      value={form.password} onChange={e => set('password', e.target.value)}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 block mb-1">Confirm Password</label>
                    <input type="password" placeholder="••••••••"
                      value={form.confirm} onChange={e => set('confirm', e.target.value)}
                      className="input-field" />
                  </div>
                </div>
              </div>
              <button onClick={handleSave} disabled={loading}
                className="btn-primary py-2.5 px-6 flex items-center gap-2 mt-2">
                <FiSave size={15} />
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
