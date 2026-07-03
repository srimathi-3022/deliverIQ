import React, { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import LoginPage from './pages/LoginPage'
import OrderPlacementPage from './pages/OrderPlacementPage'
import OrderTrackerPage from './pages/OrderTrackerPage'
import AgentDashboard from './pages/AgentDashboard'
import OperationsDashboard from './pages/OperationsDashboard'
import AnalyticsDashboard from './pages/AnalyticsDashboard'
import CustomerPortal from './pages/CustomerPortal'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState(null)
  const [userId, setUserId] = useState(null)
  const [currentPage, setCurrentPage] = useState('home')
  const [orderId, setOrderId] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    const role = localStorage.getItem('user_role')
    const id = localStorage.getItem('user_id')
    if (token && role && id) {
      setIsLoggedIn(true)
      setUserRole(role)
      setUserId(parseInt(id))
    }
  }, [])

  const handleLoginSuccess = (role, id) => {
    setIsLoggedIn(true)
    setUserRole(role)
    setUserId(id)
    setCurrentPage('home')
  }

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_role')
    localStorage.removeItem('user_id')
    setIsLoggedIn(false)
    setUserRole(null)
    setUserId(null)
    setCurrentPage('home')
  }

  const handleOrderCreated = (id) => {
    setOrderId(id)
    setCurrentPage('tracker')
  }

  const handleOrderSelected = (id) => {
    setOrderId(id)
    setCurrentPage('tracker')
  }

  if (!isLoggedIn) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />
  }

  const renderNavigation = () => {
    const baseButtons = (
      <>
        <button onClick={() => setCurrentPage('home')} className="hover:bg-orange-700 px-3 py-2 rounded">
          Home
        </button>
      </>
    )

    if (userRole === 'customer') {
      return (
        <>
          {baseButtons}
          <button onClick={() => setCurrentPage('customer')} className="hover:bg-orange-700 px-3 py-2 rounded">
            My Orders
          </button>
        </>
      )
    } else if (userRole === 'agent') {
      return (
        <>
          {baseButtons}
          <button onClick={() => setCurrentPage('agent')} className="hover:bg-orange-700 px-3 py-2 rounded">
            My Deliveries
          </button>
        </>
      )
    } else if (userRole === 'admin') {
      return (
        <>
          {baseButtons}
          <button onClick={() => setCurrentPage('operations')} className="hover:bg-orange-700 px-3 py-2 rounded">
            Operations
          </button>
          <button onClick={() => setCurrentPage('analytics')} className="hover:bg-orange-700 px-3 py-2 rounded">
            Analytics
          </button>
        </>
      )
    }
  }

  const renderPage = () => {
    if (userRole === 'customer') {
      switch(currentPage) {
        case 'home':
          return <OrderPlacementPage onOrderCreated={handleOrderCreated} />
        case 'tracker':
          return <OrderTrackerPage orderId={orderId} />
        case 'customer':
          return <CustomerPortal userId={userId} onOrderSelected={handleOrderSelected} />
        default:
          return <OrderPlacementPage onOrderCreated={handleOrderCreated} />
      }
    } else if (userRole === 'agent') {
      switch(currentPage) {
        case 'home':
          return <AgentDashboard agentUserId={userId} />
        case 'agent':
          return <AgentDashboard agentUserId={userId} />
        case 'tracker':
          return <OrderTrackerPage orderId={orderId} />
        default:
          return <AgentDashboard agentUserId={userId} />
      }
    } else if (userRole === 'admin') {
      switch(currentPage) {
        case 'operations':
          return <OperationsDashboard />
        case 'analytics':
          return <AnalyticsDashboard />
        case 'tracker':
          return <OrderTrackerPage orderId={orderId} />
        default:
          return <OperationsDashboard />
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-orange-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">DeliverIQ</h1>
            <div className="flex gap-4 items-center">
              {renderNavigation()}
              <div className="border-l border-orange-400 pl-4">
                <span className="text-sm mr-3">
                  {userRole === 'admin' ? 'Operations Manager' : userRole === 'agent' ? 'Delivery Agent' : 'Customer'} ({userId})
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-orange-700 hover:bg-orange-800 px-3 py-2 rounded text-sm"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4">
        {renderPage()}
      </main>

      <Toaster position="top-right" />
    </div>
  )
}

export default App
