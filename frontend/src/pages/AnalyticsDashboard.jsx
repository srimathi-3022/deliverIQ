import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { api } from '../services/api'

export default function AnalyticsDashboard() {
  const [summary, setSummary] = useState(null)
  const [zoneData, setZoneData] = useState([])
  const [agentData, setAgentData] = useState([])
  const [peakHours, setPeakHours] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
  }, [])

  const loadAnalytics = async () => {
    try {
      const [summaryRes, zoneRes, agentRes, hoursRes] = await Promise.all([
        api.analytics.summary(),
        api.analytics.zoneHeatmap(),
        api.analytics.agentLeaderboard(),
        api.analytics.peakHours()
      ])

      setSummary(summaryRes.data)
      setZoneData(zoneRes.data)
      setAgentData(agentRes.data)
      setPeakHours(hoursRes.data)
      setLoading(false)
    } catch (error) {
      toast.error('Failed to load analytics')
      setLoading(false)
    }
  }

  if (loading) return <div className="text-center py-8">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-600 text-sm">Total Orders</p>
          <p className="text-3xl font-bold">{summary?.total || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-600 text-sm">Delivered</p>
          <p className="text-3xl font-bold text-green-600">{summary?.delivered || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-600 text-sm">In Transit</p>
          <p className="text-3xl font-bold text-blue-600">{summary?.in_transit || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-600 text-sm">Pending</p>
          <p className="text-3xl font-bold text-yellow-600">{summary?.placed + (summary?.picked_up || 0) || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4">Zone Heatmap</h3>
          <div className="space-y-3">
            {zoneData.length === 0 ? (
              <p className="text-gray-500">No zone data available</p>
            ) : (
              zoneData.map((zone, idx) => (
                <div key={idx} className="border-b pb-3">
                  <p className="font-semibold">{zone.zone_name}</p>
                  <p className="text-sm text-gray-600">Deliveries: {zone.delivery_count}</p>
                  <div className="w-full bg-gray-200 rounded h-2 mt-2">
                    <div
                      className="bg-orange-600 h-2 rounded"
                      style={{ width: `${Math.min(100, (zone.delivery_count / 10) * 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Avg Time: {zone.avg_delivery_time.toFixed(1)} min</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4">Top Agents</h3>
          <div className="space-y-3">
            {agentData.slice(0, 5).map((agent, idx) => (
              <div key={agent.agent_id} className="border-b pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">#{idx + 1} {agent.agent_name}</p>
                    <p className="text-sm text-gray-600">Completed: {agent.completed_deliveries}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-yellow-600">★ {agent.avg_rating.toFixed(1)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4">Peak Hours (Last 24 Hours)</h3>
        <div className="flex gap-1 h-64 items-end">
          {peakHours.map((data, idx) => {
            const maxCount = Math.max(...peakHours.map(h => h.order_count)) || 1
            const height = (data.order_count / maxCount) * 100
            return (
              <div key={idx} className="flex flex-col items-center justify-end flex-1">
                <div
                  className="w-full bg-orange-600 rounded-t transition hover:bg-orange-700"
                  style={{ height: `${Math.max(height, 5)}%` }}
                  title={`${data.hour}:00 - ${data.order_count} orders`}
                />
                <span className="text-xs text-gray-600 mt-2">{data.hour}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
