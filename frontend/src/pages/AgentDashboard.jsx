import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { api } from '../services/api'

export default function AgentDashboard() {
  const [agent, setAgent] = useState(null)
  const [agentOrders, setAgentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusLoading, setStatusLoading] = useState(false)

  useEffect(() => {
    loadAgentData()
  }, [])

  const loadAgentData = async () => {
    try {
      const agentsRes = await api.agents.list()
      const ordersRes = await api.orders.list()

      setAgentOrders(ordersRes.data || [])
      if (agentsRes.data && agentsRes.data.length > 0) {
        setAgent(agentsRes.data[0])
      }
      setLoading(false)
    } catch (error) {
      console.error('Error loading data:', error)
      setLoading(false)
    }
  }

  const handleStatusChange = async (newStatus) => {
    if (!agent) return

    setStatusLoading(true)
    try {
      await api.agents.updateAvailability(agent.agent_id, { availability_status: newStatus })
      toast.success('Status updated!')
      setAgent({ ...agent, availability_status: newStatus })
    } catch (error) {
      toast.error('Failed to update status')
    } finally {
      setStatusLoading(false)
    }
  }

  const handleOrderStatusUpdate = async (orderId, newStatus) => {
    try {
      await api.orders.updateStatus(orderId, { status: newStatus, note: 'Updated by agent' })
      toast.success('Order status updated!')
      loadAgentData()
    } catch (error) {
      toast.error('Failed to update order status')
    }
  }

  if (loading) return <div className="text-center py-8">Loading...</div>

  if (!agent) return <div className="text-center py-8 text-gray-500">No agent assigned</div>

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">{agent.name}</h2>
        <div className="grid grid-cols-3 gap-4 mb-6">
          {['available', 'busy', 'offline'].map(status => (
            <button
              key={status}
              onClick={() => handleStatusChange(status)}
              disabled={statusLoading}
              className={`py-3 rounded font-semibold capitalize transition ${
                agent?.availability_status === status
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <p className="text-gray-600">Phone: {agent.phone}</p>
        <p className="text-gray-600">Active Assignments: {agent.active_assignments || 0}</p>
        <p className="text-gray-600">Status: <span className="font-semibold capitalize">{agent.availability_status}</span></p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4">My Deliveries</h3>
        {agentOrders.length === 0 ? (
          <p className="text-gray-500">No assigned orders</p>
        ) : (
          <div className="space-y-4">
            {agentOrders.map(order => (
              <div key={order.order_id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-bold">Order #{order.order_id}</p>
                    <p className="text-sm text-gray-600">{order.delivery_address}</p>
                  </div>
                  <span className="px-3 py-1 rounded bg-blue-100 text-blue-800 text-sm font-semibold capitalize">
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
                {order.status !== 'delivered' && (
                  <div className="flex gap-2 mt-3">
                    {order.status === 'placed' && (
                      <button
                        onClick={() => handleOrderStatusUpdate(order.order_id, 'picked_up')}
                        className="px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                      >
                        Mark Picked Up
                      </button>
                    )}
                    {order.status === 'picked_up' && (
                      <button
                        onClick={() => handleOrderStatusUpdate(order.order_id, 'in_transit')}
                        className="px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                      >
                        Mark In Transit
                      </button>
                    )}
                    {order.status === 'in_transit' && (
                      <button
                        onClick={() => handleOrderStatusUpdate(order.order_id, 'delivered')}
                        className="px-3 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
