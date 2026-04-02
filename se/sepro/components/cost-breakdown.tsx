"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  type CloudProvider,
  computePricing,
  storagePricing,
  databasePricing,
  providerNames,
} from "@/lib/cloud-pricing"
import { TrendingUp } from "lucide-react"
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts"

interface CostBreakdownProps {
  computeInstances: number
  computeTier: number
  storageGb: number
  storageTier: number
  databaseInstances: number
  databaseTier: number
  databaseStorageGb: number
}

export function CostBreakdown({
  computeInstances,
  computeTier,
  storageGb,
  storageTier,
  databaseInstances,
  databaseTier,
  databaseStorageGb,
}: CostBreakdownProps) {
  const hoursPerMonth = 730
  const providers: CloudProvider[] = ["aws", "gcp", "azure"]

  const breakdownData = useMemo(() => {
    return providers.map((provider) => {
      const compute = computePricing[provider][computeTier]
      const storage = storagePricing[provider][storageTier]
      const database = databasePricing[provider][databaseTier]

      const computeCost = compute.hourlyRate * hoursPerMonth * computeInstances
      const storageCost = storage.perGbMonth * storageGb
      const databaseComputeCost =
        database.hourlyRate * hoursPerMonth * databaseInstances
      const databaseStorageCost =
        Math.max(0, databaseStorageGb - database.storage) *
        database.storagePerGb *
        databaseInstances

      return {
        provider: provider.toUpperCase(),
        fullName: providerNames[provider],
        compute: computeCost,
        storage: storageCost,
        database: databaseComputeCost + databaseStorageCost,
        total: computeCost + storageCost + databaseComputeCost + databaseStorageCost,
      }
    })
  }, [
    computeInstances,
    computeTier,
    storageGb,
    storageTier,
    databaseInstances,
    databaseTier,
    databaseStorageGb,
  ])

  const chartData = breakdownData.map((item) => ({
    name: item.provider,
    Compute: item.compute,
    Storage: item.storage,
    Database: item.database,
  }))

  const totalChartData = breakdownData.map((item) => ({
    name: item.provider,
    Total: item.total,
  }))

  const colors = {
    aws: "oklch(0.70 0.18 45)",
    gcp: "oklch(0.65 0.15 280)",
    azure: "oklch(0.70 0.15 220)",
  }

  const providerColorMap: Record<string, string> = {
    AWS: colors.aws,
    GCP: colors.gcp,
    AZURE: colors.azure,
  }

  return (
    <Card className="border-border/50 bg-card">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <TrendingUp className="h-5 w-5 text-primary" />
          Cost Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={totalChartData} layout="vertical">
              <XAxis
                type="number"
                tickFormatter={(value) => `$${value}`}
                stroke="oklch(0.65 0 0)"
                fontSize={12}
              />
              <YAxis
                type="category"
                dataKey="name"
                stroke="oklch(0.65 0 0)"
                fontSize={12}
                width={60}
              />
              <Tooltip
                formatter={(value: number) => [`$${value.toFixed(2)}`, "Total"]}
                contentStyle={{
                  backgroundColor: "oklch(0.17 0.005 260)",
                  border: "1px solid oklch(0.28 0.005 260)",
                  borderRadius: "8px",
                  color: "oklch(0.98 0 0)",
                }}
                cursor={{ fill: "oklch(0.22 0.005 260)" }}
              />
              <Bar dataKey="Total" radius={[0, 4, 4, 0]}>
                {totalChartData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={providerColorMap[entry.name]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {breakdownData.map((item) => (
            <div
              key={item.provider}
              className="rounded-lg border border-border/50 bg-secondary/30 p-4"
            >
              <h4 className="mb-3 font-medium">{item.fullName}</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Compute</span>
                  <span className="tabular-nums">${item.compute.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Storage</span>
                  <span className="tabular-nums">${item.storage.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Database</span>
                  <span className="tabular-nums">${item.database.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-border/50 pt-2 font-medium">
                  <span>Total</span>
                  <span className="tabular-nums">${item.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
