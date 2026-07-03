import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '../services/api'

export default function LoginPage({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: '',
    role: 'customer'
  })

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      console.log('Logging in with:', formData.email)
      const response = await api.auth.login({
        email: formData.email,
        password: formData.password
      })

      console.log('Login response:', response.data)

      if (response.data && response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token)
        localStorage.setItem('user_role', response.data.role)
        localStorage.setItem('user_id', response.data.user_id)
        toast.success('Login successful!')
        onLoginSuccess(response.data.role, response.data.user_id)
      } else {
        toast.error('Invalid response from server')
      }
    } catch (error) {
      console.error('Login error:', error)
      const errorMsg = error.response?.data?.detail || error.message || 'Login failed'
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      console.log('Registering with:', formData.email)
      const response = await api.auth.register({
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
        phone: formData.phone,
        role: formData.role
      })

      console.log('Register response:', response.data)

      if (response.data && response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token)
        localStorage.setItem('user_role', response.data.role)
        localStorage.setItem('user_id', response.data.user_id)
        toast.success('Registration successful!')
        onLoginSuccess(response.data.role, response.data.user_id)
      } else {
        toast.error('Invalid response from server')
      }
    } catch (error) {
      console.error('Register error:', error)
      const errorMsg = error.response?.data?.detail || error.message || 'Registration failed'
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = isLogin ? handleLogin : handleRegister

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center text-orange-600 mb-2">DeliverIQ</h1>
        <p className="text-center text-gray-600 mb-6">Order & Delivery Management System</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="John Doe"
                  required={!isLogin}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="555-1234"
                  required={!isLogin}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="customer">Customer</option>
                  <option value="agent">Delivery Agent</option>
                  <option value="admin">Operations Manager</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 text-white py-2 rounded-lg font-semibold hover:bg-orange-700 disabled:opacity-50 transition"
          >
            {loading ? 'Loading...' : isLogin ? 'Login' : 'Register'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600 text-sm">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
            <button
              onClick={() => {
                setIsLogin(!isLogin)
                setFormData({
                  email: '',
                  password: '',
                  full_name: '',
                  phone: '',
                  role: 'customer'
                })
              }}
              className="text-orange-600 font-semibold hover:underline ml-1"
            >
              {isLogin ? 'Register here' : 'Login here'}
            </button>
          </p>
        </div>

        {isLogin && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg text-sm text-blue-800">
            <p className="font-semibold mb-2">Test Accounts:</p>
            <p className="mb-1">
              <strong>Admin:</strong><br/>
              admin@example.com / password
            </p>
            <p className="mb-1">
              <strong>Agent:</strong><br/>
              agent@example.com / password
            </p>
            <p>
              <strong>Customer:</strong><br/>
              test@example.com / password
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
