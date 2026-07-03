import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { api } from '../services/api'

export default function OperationsDashboard() {
  const [zones, setZones] = useState([])
  const [agents, setAgents] = useState([])
  const [orders, setOrders] = useState([])
  const [selectedZone, setSelectedZone] = useState(null)
  const [selectedAgent, setSelectedAgent] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [suggestedAgent, setSuggestedAgent] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (selectedZone) {
      loadOrdersByZone(selectedZone)
    }
  }, [selectedZone])

  const loadData = async () => {
    try {
      const zonesRes = await api.zones.list()
      const agentsRes = await api.agents.list()
      setZones(zonesRes.data)
      setAgents(agentsRes.data)
      setLoading(false)
    } catch (error) {
      toast.error('Failed to load data')
      setLoading(false)
    }
  }

  const loadOrdersByZone = async (zoneId) => {
    try {
      const res = await api.orders.list()
      const filtered = res.data.filter(o => o.zone_id === parseInt(zoneId))
      setOrders(filtered)
    } catch (error) {
      toast.error('Failed to load orders')
    }
  }

  const handleSuggestAgent = async (orderId) => {
    try {
      const res = await api.orders.suggestAgent(orderId)
      setSuggestedAgent(res.data)
    } catch (error) {
      toast.error('No available agents in this zone')
    }
  }

  const handleAssignOrder = async (orderId) => {
    if (!selectedAgent) {
      toast.error('Please select an agent')
      return
    }

    try {
      await api.orders.assign(orderId, { agent_id: selectedAgent })
      toast.success('Order assigned successfully!')
      setSelectedAgent(null)
      setSuggestedAgent(null)
      loadOrdersByZone(selectedZone)
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to assign order')
    }
  }

  if (loading) return <div className="text-center py-8">Loading...</div>

  const zoneAgents = agents.filter(a => a.zone_id === parseInt(selectedZone))
  const unassignedOrders = orders
  const assignedOrders = orders

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">Operations Dashboard</h2>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Select Zone</label>
          <select
            value={selectedZone || ''}
            onChange={(e) => setSelectedZone(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full md:w-64 border rounded px-3 py-2"
          >
            <option value="">Choose a zone...</option>
            {zones.map(zone => (
              <option key={zone.zone_id} value={zone.zone_id}>
                {zone.zone_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedZone && (
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold mb-4">Available Agents</h3>
            <div className="space-y-2">
              {zoneAgents.length === 0 ? (
                <p className="text-gray-500">No agents in this zone</p>
              ) : (
                zoneAgents.map(agent => (
                  <div
                    key={agent.agent_id}
                    onClick={() => setSelectedAgent(agent.agent_id)}
                    className={`p-3 rounded border cursor-pointer transition ${
                      selectedAgent === agent.agent_id
                        ? 'border-orange-600 bg-orange-50'
                        : agent.availability_status === 'available'
                        ? 'border-green-200 bg-green-50'
                        : 'border-gray-200 opacity-50'
                    }`}
                  >
                    <p className="font-semibold">{agent.name}</p>
                    <p className="text-sm text-gray-600">
                      Status: <span className={`font-semibold ${
                        agent.availability_status === 'available' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {agent.availability_status}
                      </span>
                    </p>
                    <p className="text-sm text-gray-600">Active: {agent.active_assignments}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold mb-4">Unassigned Orders</h3>
            <div className="space-y-2">
              {unassignedOrders.length === 0 ? (
                <p className="text-gray-500">No unassigned orders</p>
              ) : (
                unassignedOrders.map(order => (
                  <div
                    key={order.order_id}
                    onClick={() => setSelectedOrder(order.order_id)}
                    className={`p-3 rounded border cursor-pointer transition ${
                      selectedOrder === order.order_id ? 'border-blue-600 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <p className="font-semibold">Order #{order.order_id}</p>
                    <p className="text-sm text-gray-600">{order.delivery_address}</p>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleSuggestAgent(order.order_id)}
                        className="text-xs bg-purple-500 text-white px-2 py-1 rounded hover:bg-purple-600"
                      >
                        Auto-Assign
                      </button>
                      {suggestedAgent?.agent_id === order.order_id && suggestedAgent && (
                        <span className="text-xs text-green-600">Suggested: {suggestedAgent.name}</span>
                      )}
                      {selectedAgent && (
                        <button
                          onClick={() => handleAssignOrder(order.order_id)}
                          className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                        >
                          Assign Selected
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
