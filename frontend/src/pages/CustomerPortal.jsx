import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { api } from '../services/api'

export default function CustomerPortal({ userId, onOrderSelected }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [zones, setZones] = useState([])

  useEffect(() => {
    loadCustomerData()
  }, [])

  const loadCustomerData = async () => {
    try {
      const zonesRes = await api.zones.list()
      setZones(zonesRes.data || [])

      // Load all orders - they're filtered by authenticated user on backend
      try {
        const ordersRes = await api.orders.list()
        setOrders(ordersRes.data || [])
      } catch (error) {
        console.log('Could not load orders:', error)
        setOrders([])
      }

      setLoading(false)
    } catch (error) {
      console.error('Load error:', error)
      toast.error('Failed to load data')
      setLoading(false)
    }
  }

  const handleReorder = async (order) => {
    try {
      const newOrder = await api.orders.create({
        zone_id: order.zone_id,
        delivery_address: order.delivery_address,
        items: order.items
      })
      toast.success('Order re-placed successfully!')
      onOrderSelected(newOrder.data.order_id)
    } catch (error) {
      toast.error('Failed to re-order')
    }
  }

  if (!userId) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 text-center text-gray-500">
        Please login to view your orders
      </div>
    )
  }

  if (loading) return <div className="text-center py-8">Loading...</div>

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">Your Orders</h2>

      {orders.length === 0 ? (
        <p className="text-gray-500">No orders yet</p>
      ) : (
        <div className="grid gap-4">
          {orders.map(order => (
            <div key={order.order_id} className="border rounded-lg p-4 hover:shadow-md transition">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-lg font-bold">Order #{order.order_id}</p>
                  <p className="text-sm text-gray-600">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                  order.status === 'in_transit' ? 'bg-blue-100 text-blue-800' :
                  order.status === 'picked_up' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {order.status.replace('_', ' ')}
                </span>
              </div>

              <div className="space-y-2 mb-4 text-sm">
                <p><span className="font-semibold">Address:</span> {order.delivery_address}</p>
                <p><span className="font-semibold">Zone:</span> {zones.find(z => z.zone_id === order.zone_id)?.zone_name}</p>
                <p><span className="font-semibold">Items:</span> {order.items?.length || 0}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onOrderSelected(order.order_id)}
                  className="flex-1 bg-orange-600 text-white px-3 py-2 rounded hover:bg-orange-700"
                >
                  View Details
                </button>
                <button
                  onClick={() => handleReorder(order)}
                  className="flex-1 bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700"
                >
                  Re-Order
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
