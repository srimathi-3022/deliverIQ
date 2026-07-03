import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { api } from '../services/api'

export default function OrderPlacementPage({ onOrderCreated }) {
  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [formData, setFormData] = useState({
    zone_id: '',
    delivery_address: '',
    items: [{ item_name: '', quantity: 1 }]
  })

  useEffect(() => {
    loadZones()
  }, [])

  const loadZones = async () => {
    try {
      console.log('Loading zones...')
      const res = await api.zones.list()
      console.log('Zones loaded:', res.data)
      setZones(res.data || [])
      setPageLoading(false)
    } catch (error) {
      console.error('Zone load error:', error)
      toast.error('Failed to load zones')
      setPageLoading(false)
      setZones([])
    }
  }

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { item_name: '', quantity: 1 }]
    })
  }

  const handleRemoveItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index)
    })
  }

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items]
    newItems[index][field] = value
    setFormData({ ...formData, items: newItems })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.zone_id || !formData.delivery_address) {
      toast.error('Please fill all required fields')
      return
    }

    setLoading(true)
    try {
      const orderRes = await api.orders.create({
        zone_id: parseInt(formData.zone_id),
        delivery_address: formData.delivery_address,
        items: formData.items
      })

      toast.success('Order placed successfully!')
      onOrderCreated(orderRes.data.order_id)

      setFormData({
        customer_name: '',
        customer_email: '',
        customer_phone: '',
        zone_id: '',
        delivery_address: '',
        items: [{ item_name: '', quantity: 1 }]
      })
    } catch (error) {
      console.error('Order creation error:', error)
      let errorMsg = 'Failed to place order'

      if (error.response?.data?.detail) {
        if (typeof error.response.data.detail === 'string') {
          errorMsg = error.response.data.detail
        } else if (Array.isArray(error.response.data.detail)) {
          errorMsg = error.response.data.detail[0]?.msg || 'Validation error'
        }
      }

      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  if (pageLoading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-center text-gray-500">Loading zones...</p>
      </div>
    )
  }

  if (zones.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-center text-red-500">No zones available. Please try again.</p>
      </div>
    )
  }

  return (
    <div className="w-full bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Place Your Order</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Delivery Zone *</label>
            <select
              value={formData.zone_id}
              onChange={(e) => setFormData({ ...formData, zone_id: e.target.value })}
              className="w-full border rounded px-3 py-2"
              required
            >
              <option value="">Select Zone</option>
              {zones.map(zone => (
                <option key={zone.zone_id} value={zone.zone_id}>
                  {zone.zone_name} ({zone.avg_delivery_minutes} min)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Delivery Address *</label>
          <textarea
            value={formData.delivery_address}
            onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter delivery address"
            rows="3"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Items</label>
          {formData.items.map((item, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={item.item_name}
                onChange={(e) => handleItemChange(index, 'item_name', e.target.value)}
                placeholder="Item name"
                className="flex-1 border rounded px-3 py-2"
              />
              <input
                type="number"
                min="1"
                value={item.quantity || 1}
                onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 1)}
                className="w-20 border rounded px-3 py-2"
              />
              {formData.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveItem(index)}
                  className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddItem}
            className="text-blue-500 hover:text-blue-700 mt-2"
          >
            + Add Item
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-600 text-white py-2 rounded font-semibold hover:bg-orange-700 disabled:opacity-50"
        >
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  )
}
