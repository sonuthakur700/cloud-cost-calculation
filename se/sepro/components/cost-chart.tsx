"use client"

import { useMemo } from "react"
import type { ResourceConfig } from "@/app/page"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  type CloudProvider,
  computePricing,
  storagePricing,
  databasePricing,
  providerNames,
} from "@/lib/cloud-pricing"
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  Legend,
} from "recharts"
import { TrendingUp } from "lucide-react"

interface CostChartProps {
  config: ResourceConfig
}

export function CostChart({ config }: CostChartProps) {
  const hoursPerMonth = 730
  const providers: CloudProvider[] = ["aws", "gcp", "azure"]

  const chartData = useMemo(() => {
    return providers.map((provider) => {
      const compute = computePricing[provider][config.computeTier]
      const storage = storagePricing[provider][config.storageTier]
      const database = databasePricing[provider][config.databaseTier]

      const computeCost = compute.hourlyRate * hoursPerMonth * config.computeInstances
      const storageCost = storage.perGbMonth * config.storageGb
      const databaseComputeCost = database.hourlyRate * hoursPerMonth * config.databaseInstances
      const databaseStorageCost =
        Math.max(0, config.databaseStorageGb - database.storage) *
        database.storagePerGb *
        config.databaseInstances

      return {
        name: provider.toUpperCase(),
        fullName: providerNames[provider],
        Compute: Math.round(computeCost * 100) / 100,
        Storage: Math.round(storageCost * 100) / 100,
        Database: Math.round((databaseComputeCost + databaseStorageCost) * 100) / 100,
        total: computeCost + storageCost + databaseComputeCost + databaseStorageCost,
      }
    })
  }, [config])

  const providerColors: Record<string, string> = {
    AWS: "#f97316",
    GCP: "#3b82f6",
    AZURE: "#0ea5e9",
  }

  const categoryColors = {
    Compute: "#f97316",
    Storage: "#3b82f6",
    Database: "#10b981",
  }

  return (
    <Card className="border-border/40 bg-card/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          Cost Breakdown by Service
        </CardTitle>
        <div className="flex items-center gap-4 text-xs">
          {Object.entries(categoryColors).map(([key, color]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-muted-foreground">{key}</span>
            </div>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barCategoryGap="20%">
              <XAxis
                dataKey="name"
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  const total = payload.reduce((sum, entry) => sum + (entry.value as number), 0)
                  return (
                    <div className="rounded-lg border border-border/50 bg-popover px-3 py-2 shadow-xl">
                      <p className="mb-2 text-xs font-medium">{label}</p>
                      {payload.map((entry) => (
                        <div key={entry.name} className="flex items-center justify-between gap-4 text-xs">
                          <div className="flex items-center gap-1.5">
                            <div
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: entry.color }}
                            />
                            <span className="text-muted-foreground">{entry.name}</span>
                          </div>
                          <span className="tabular-nums font-medium">${(entry.value as number).toFixed(2)}</span>
                        </div>
                      ))}
                      <div className="mt-2 flex items-center justify-between gap-4 border-t border-border/50 pt-2 text-xs">
                        <span className="font-medium">Total</span>
                        <span className="tabular-nums font-semibold">${total.toFixed(2)}</span>
                      </div>
                    </div>
                  )
                }}
                cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }}
              />
              <Bar dataKey="Compute" stackId="a" fill={categoryColors.Compute} radius={[0, 0, 0, 0]} />
              <Bar dataKey="Storage" stackId="a" fill={categoryColors.Storage} radius={[0, 0, 0, 0]} />
              <Bar dataKey="Database" stackId="a" fill={categoryColors.Database} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
