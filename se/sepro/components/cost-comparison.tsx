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
  PieChart,
  Pie,
} from "recharts"
import { ArrowRight, TrendingDown, TrendingUp, Table2 } from "lucide-react"

interface CostComparisonProps {
  config: ResourceConfig
}

export function CostComparison({ config }: CostComparisonProps) {
  const hoursPerMonth = 730
  const providers: CloudProvider[] = ["aws", "gcp", "azure"]

  const breakdownData = useMemo(() => {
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
        provider,
        name: provider.toUpperCase(),
        fullName: providerNames[provider],
        computeName: compute.name,
        storageName: storage.name,
        databaseName: database.name,
        compute: computeCost,
        storage: storageCost,
        database: databaseComputeCost + databaseStorageCost,
        total: computeCost + storageCost + databaseComputeCost + databaseStorageCost,
      }
    })
  }, [config])

  const lowestTotal = Math.min(...breakdownData.map((d) => d.total))
  const highestTotal = Math.max(...breakdownData.map((d) => d.total))
  const savings = highestTotal - lowestTotal
  const savingsPercent = ((savings / highestTotal) * 100).toFixed(0)

  const providerColors: Record<string, string> = {
    AWS: "#f97316",
    GCP: "#3b82f6",
    AZURE: "#0ea5e9",
  }

  const lowestProvider = breakdownData.find((d) => d.total === lowestTotal)

  return (
    <div className="space-y-6">
      {/* Savings Summary */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex items-center gap-6 py-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <TrendingDown className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Potential Monthly Savings</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tabular-nums text-primary">
                ${savings.toFixed(2)}
              </span>
              <span className="text-sm text-muted-foreground">
                ({savingsPercent}% less)
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              by choosing {lowestProvider?.fullName} over the highest-cost option
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground" />
        </CardContent>
      </Card>

      {/* Horizontal Bar Comparison */}
      <Card className="border-border/40 bg-card/50">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            Total Cost Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdownData} layout="vertical" barCategoryGap="25%">
                <XAxis
                  type="number"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={50}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const data = payload[0].payload
                    return (
                      <div className="rounded-lg border border-border/50 bg-popover px-3 py-2 shadow-xl">
                        <p className="mb-1 text-xs font-medium">{data.fullName}</p>
                        <p className="text-lg font-bold tabular-nums">${data.total.toFixed(2)}/mo</p>
                      </div>
                    )
                  }}
                  cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }}
                />
                <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                  {breakdownData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={providerColors[entry.name]}
                      opacity={entry.total === lowestTotal ? 1 : 0.6}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Table */}
      <Card className="border-border/40 bg-card/50">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Table2 className="h-4 w-4 text-muted-foreground" />
            Detailed Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="pb-3 text-left font-medium text-muted-foreground">Service</th>
                  {breakdownData.map((data) => (
                    <th key={data.provider} className="pb-3 text-right font-medium">
                      <span style={{ color: providerColors[data.name] }}>{data.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                <tr>
                  <td className="py-3 text-muted-foreground">Compute</td>
                  {breakdownData.map((data) => (
                    <td key={data.provider} className="py-3 text-right tabular-nums">
                      ${data.compute.toFixed(2)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 text-muted-foreground">Storage</td>
                  {breakdownData.map((data) => (
                    <td key={data.provider} className="py-3 text-right tabular-nums">
                      ${data.storage.toFixed(2)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 text-muted-foreground">Database</td>
                  {breakdownData.map((data) => (
                    <td key={data.provider} className="py-3 text-right tabular-nums">
                      ${data.database.toFixed(2)}
                    </td>
                  ))}
                </tr>
                <tr className="bg-secondary/30 font-medium">
                  <td className="py-3 pl-2">Total</td>
                  {breakdownData.map((data) => (
                    <td key={data.provider} className="py-3 pr-2 text-right tabular-nums">
                      <span className={data.total === lowestTotal ? "text-primary" : ""}>
                        ${data.total.toFixed(2)}
                      </span>
                      {data.total === lowestTotal && (
                        <span className="ml-1 text-[10px] text-primary">Best</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Annual Projection */}
      <Card className="border-border/40 bg-card/50">
        <CardHeader className="pb-4">
          <CardTitle className="text-sm font-medium">Annual Projection</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            {breakdownData.map((data) => (
              <div
                key={data.provider}
                className={`rounded-lg border p-4 ${
                  data.total === lowestTotal
                    ? "border-primary/30 bg-primary/5"
                    : "border-border/40"
                }`}
              >
                <p className="text-xs text-muted-foreground">{data.fullName}</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  ${(data.total * 12).toFixed(0)}
                  <span className="text-sm font-normal text-muted-foreground">/yr</span>
                </p>
                {data.total !== lowestTotal && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    +${((data.total - lowestTotal) * 12).toFixed(0)} annually
                  </p>
                )}
                {data.total === lowestTotal && (
                  <p className="mt-1 text-xs text-primary">Best annual value</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
