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
  calculateMonthlyCost,
} from "@/lib/cloud-pricing"
import { CheckCircle, Server, HardDrive, Database } from "lucide-react"

interface ProviderCardsProps {
  config: ResourceConfig
}

export function ProviderCards({ config }: ProviderCardsProps) {
  const hoursPerMonth = 730
  const providers: CloudProvider[] = ["aws", "gcp", "azure"]

  const providerData = useMemo(() => {
    const costs = providers.map((provider) => ({
      provider,
      cost: calculateMonthlyCost(
        provider,
        config.computeInstances,
        config.computeTier,
        config.storageGb,
        config.storageTier,
        config.databaseInstances,
        config.databaseTier,
        config.databaseStorageGb
      ),
    }))
    
    const lowestCost = Math.min(...costs.map((c) => c.cost))
    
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
      const total = computeCost + storageCost + databaseComputeCost + databaseStorageCost

      return {
        provider,
        name: providerNames[provider],
        compute: { name: compute.name, cost: computeCost },
        storage: { name: storage.name, cost: storageCost },
        database: { name: database.name, cost: databaseComputeCost + databaseStorageCost },
        total,
        isLowest: total === lowestCost,
      }
    })
  }, [config])

  const providerStyles: Record<CloudProvider, { accent: string; bg: string; border: string }> = {
    aws: { accent: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20" },
    gcp: { accent: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
    azure: { accent: "text-sky-400", bg: "bg-sky-500/10", border: "border-sky-500/20" },
  }

  return (
    <Card className="border-border/40 bg-card/50">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
          Service Details
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-3">
          {providerData.map((data) => {
            const styles = providerStyles[data.provider]
            return (
              <div
                key={data.provider}
                className={`rounded-xl border p-4 transition-all ${
                  data.isLowest
                    ? `${styles.border} ${styles.bg}`
                    : "border-border/40 bg-secondary/30"
                }`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className={`text-sm font-semibold ${styles.accent}`}>
                    {data.name}
                  </span>
                  {data.isLowest && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                      Recommended
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-6 w-6 items-center justify-center rounded ${styles.bg}`}>
                      <Server className={`h-3 w-3 ${styles.accent}`} />
                    </div>
                    <div className="flex flex-1 items-center justify-between">
                      <span className="text-xs text-muted-foreground">Compute</span>
                      <span className="text-xs font-medium tabular-nums">
                        ${data.compute.cost.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={`flex h-6 w-6 items-center justify-center rounded ${styles.bg}`}>
                      <HardDrive className={`h-3 w-3 ${styles.accent}`} />
                    </div>
                    <div className="flex flex-1 items-center justify-between">
                      <span className="text-xs text-muted-foreground">Storage</span>
                      <span className="text-xs font-medium tabular-nums">
                        ${data.storage.cost.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={`flex h-6 w-6 items-center justify-center rounded ${styles.bg}`}>
                      <Database className={`h-3 w-3 ${styles.accent}`} />
                    </div>
                    <div className="flex flex-1 items-center justify-between">
                      <span className="text-xs text-muted-foreground">Database</span>
                      <span className="text-xs font-medium tabular-nums">
                        ${data.database.cost.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-border/50 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Monthly Total</span>
                    <span className="text-lg font-semibold tabular-nums">
                      ${data.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
