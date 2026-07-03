import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { api, websocketURL } from '../services/api'
import { Clock, CheckCircle, Truck } from 'lucide-react'

export default function OrderTrackerPage({ orderId }) {
  const [order, setOrder] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ rating: 5, comments: '' })
  const [submittingFeedback, setSubmittingFeedback] = useState(false)

  useEffect(() => {
    if (!orderId) return

    loadOrder()

    try {
      const ws = new WebSocket(websocketURL(orderId))

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          if (message.type === 'status_update') {
            setOrder(prev => ({ ...prev, status: message.status }))
            loadOrder()
          }
        } catch (e) {
          console.error('WebSocket message error:', e)
        }
      }

      ws.onerror = (error) => {
        console.warn('WebSocket error (will reload via HTTP):', error)
        // Poll for updates every 5 seconds as fallback
        const interval = setInterval(loadOrder, 5000)
        return () => clearInterval(interval)
      }

      return () => ws.close()
    } catch (error) {
      console.warn('WebSocket connection error:', error)
      // Poll for updates every 5 seconds as fallback
      const interval = setInterval(loadOrder, 5000)
      return () => clearInterval(interval)
    }
  }, [orderId])

  const loadOrder = async () => {
    try {
      const res = await api.orders.getById(orderId)
      setOrder(res.data.order)
      setTimeline(res.data.timeline)
      setLoading(false)
    } catch (error) {
      toast.error('Failed to load order')
      setLoading(false)
    }
  }

  const handleSubmitFeedback = async () => {
    setSubmittingFeedback(true)
    try {
      await api.feedback.submit(orderId, feedback)
      toast.success('Feedback submitted!')
      setFeedback({ rating: 5, comments: '' })
      loadOrder()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit feedback')
    } finally {
      setSubmittingFeedback(false)
    }
  }

  if (loading) return <div className="text-center py-8"><div className="skeleton h-20 w-full"></div></div>
  if (!order) return <div className="text-center py-8">Order not found</div>

  const statusSteps = ['placed', 'picked_up', 'in_transit', 'delivered']
  const currentStepIndex = statusSteps.indexOf(order.status)

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Order #{order.order_id}</h2>
        <p className="text-gray-600">Status: <span className="font-semibold capitalize">{order.status.replace('_', ' ')}</span></p>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          {statusSteps.map((step, index) => (
            <div key={step} className="flex flex-col items-center flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                index <= currentStepIndex ? 'bg-orange-600 text-white' : 'bg-gray-300'
              }`}>
                {index < currentStepIndex ? <CheckCircle size={20} /> : <div className="text-sm">{index + 1}</div>}
              </div>
              <span className="text-sm capitalize">{step.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <p className="text-sm text-gray-600">
          Estimated Delivery: <span className="font-semibold">{new Date(order.estimated_delivery_at).toLocaleString()}</span>
        </p>
        <p className="text-sm text-gray-600">
          Delivery Address: <span className="font-semibold">{order.delivery_address}</span>
        </p>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-bold mb-4">Timeline</h3>
        <div className="space-y-4">
          {timeline.length === 0 ? (
            <p className="text-gray-500">No timeline events yet</p>
          ) : (
            timeline.map((event, index) => (
              <div key={index} className="border-l-4 border-orange-600 pl-4 py-2">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold capitalize">{event.status.replace('_', ' ')}</p>
                    <p className="text-sm text-gray-600">{event.note}</p>
                  </div>
                  <span className="text-xs text-gray-500">{new Date(event.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {order.status === 'delivered' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-bold mb-4">Rate Your Delivery</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-2">Rating (1-5)</label>
              <select
                value={feedback.rating}
                onChange={(e) => setFeedback({ ...feedback, rating: parseInt(e.target.value) })}
                className="w-full border rounded px-3 py-2"
              >
                {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>{r} Stars</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Comments</label>
              <textarea
                value={feedback.comments}
                onChange={(e) => setFeedback({ ...feedback, comments: e.target.value })}
                placeholder="Share your feedback..."
                className="w-full border rounded px-3 py-2"
                rows="3"
              />
            </div>
            <button
              onClick={handleSubmitFeedback}
              disabled={submittingFeedback}
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
