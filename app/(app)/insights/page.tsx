'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { BarChart3, TrendingDown, AlertTriangle, DollarSign } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getCurrentUser } from '@/lib/current-user'
import { getPantryItems, peekPantryItems } from '@/lib/db/pantry'
import { isExpiringSoon, isExpired, isLowStock, formatCurrency } from '@/lib/utils'
import type { PantryItem } from '@/types'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'

// Jar Labels chart colours (charts render SVG, so they need literal values, not CSS classes).
const CHART = { bar: '#1B2A41', grid: '#E6DAC0', tick: '#475467', border: '#D4C4A4' }

function StatBox({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: string; sub?: string; color: string
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </div>
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function InsightsPage() {
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const user = await getCurrentUser()
    if (!user) return
    const cached = peekPantryItems(user.id)
    if (cached) { setPantryItems(cached); setLoading(false) }
    try {
      const items = await getPantryItems(user.id)
      setPantryItems(items)
    } catch {
      toast.error('Failed to load insights')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  // Derived data
  const byCategory = Object.entries(
    pantryItems.reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1
      return acc
    }, {})
  )
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  const totalPurchaseValue = pantryItems.reduce((sum, i) => sum + (i.purchase_price || 0), 0)

  const expiringItems = pantryItems.filter(i => isExpiringSoon(i.expiry_date))
  const expiredItems = pantryItems.filter(i => isExpired(i.expiry_date))
  const wasteValue = expiredItems.reduce((sum, i) => sum + (i.purchase_price || 0), 0)
  const lowStock = pantryItems.filter(isLowStock)

  const stockStatus = [
    { name: 'Good stock', color: '#2E6B3A', value: pantryItems.filter(i => !isLowStock(i) && !isExpired(i.expiry_date)).length },
    { name: 'Low stock', color: '#B8862B', value: lowStock.length },
    { name: 'Expiring soon', color: '#E36A2E', value: expiringItems.length },
    { name: 'Expired', color: '#A8321C', value: expiredItems.length },
  ].filter(d => d.value > 0)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    )
  }

  if (pantryItems.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No data yet"
        description="Add items to your pantry to see insights"
      />
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Food Insights</h1>
        <p className="text-muted-foreground text-sm mt-1">An overview of your pantry health and food habits</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBox
          icon={DollarSign}
          label="Estimated stock value"
          value={formatCurrency(totalPurchaseValue)}
          sub="based on purchase prices"
          color="bg-secondary text-primary"
        />
        <StatBox
          icon={TrendingDown}
          label="Estimated waste"
          value={formatCurrency(wasteValue)}
          sub={`${expiredItems.length} expired item${expiredItems.length !== 1 ? 's' : ''}`}
          color="bg-destructive-soft text-destructive"
        />
        <StatBox
          icon={AlertTriangle}
          label="Expiring within 7 days"
          value={String(expiringItems.length)}
          sub={expiringItems.map(i => i.name).slice(0, 2).join(', ') || 'None — well done!'}
          color="bg-warning-soft text-warning"
        />
        <StatBox
          icon={BarChart3}
          label="Low stock alerts"
          value={String(lowStock.length)}
          sub={lowStock.map(i => i.name).slice(0, 2).join(', ') || 'All well stocked'}
          color="bg-secondary text-primary"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Items by category bar chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Items by category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={byCategory} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 13, fill: CHART.tick }}
                  tickFormatter={(v) => v.charAt(0).toUpperCase() + v.slice(1, 4)}
                />
                <YAxis tick={{ fontSize: 13, fill: CHART.tick }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '6px', border: `2px solid ${CHART.border}`, background: '#FFFCF5', fontSize: 14 }}
                  formatter={(v) => [v, 'items']}
                />
                <Bar dataKey="value" fill={CHART.bar} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Stock status pie chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Stock health</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={stockStatus}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {stockStatus.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '6px', border: `2px solid ${CHART.border}`, background: '#FFFCF5', fontSize: 14 }}
                />
                <Legend wrapperStyle={{ fontSize: 14 }} formatter={(v) => <span style={{ color: '#1B2A41' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Expiring items table */}
      {(expiringItems.length > 0 || expiredItems.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Items needing attention</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground border-b">
                    <th className="pb-2 font-medium">Item</th>
                    <th className="pb-2 font-medium">Category</th>
                    <th className="pb-2 font-medium">Qty</th>
                    <th className="pb-2 font-medium">Expiry</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[...expiredItems, ...expiringItems].map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 font-medium text-foreground">{item.name}</td>
                      <td className="py-2.5 text-muted-foreground capitalize">{item.category}</td>
                      <td className="py-2.5 text-muted-foreground">{item.quantity} {item.unit}</td>
                      <td className="py-2.5 text-muted-foreground">
                        {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString('en-ZA') : '—'}
                      </td>
                      <td className="py-2.5">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isExpired(item.expiry_date)
                            ? 'bg-destructive-soft text-destructive'
                            : 'bg-warning-soft text-warning'
                        }`}>
                          {isExpired(item.expiry_date) ? 'Expired' : 'Expiring soon'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
