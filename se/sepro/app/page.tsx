"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Cloud, Server, Database, HardDrive, Calculator, TrendingDown, Loader2, Check } from "lucide-react"
import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"

type Provider = "aws" | "gcp" | "azure"

interface CostBreakdown {
  service: string
  name: string
  monthly_cost: number
  details: Record<string, number | string>
}

interface CostResult {
  provider: string
  breakdown: CostBreakdown[]
  total_monthly: number
  total_yearly: number
}

interface ComparisonResult {
  comparison: Record<string, { monthly: number; yearly: number }>
  cheapest: { provider: string; monthly: number; yearly: number }
  savings: Record<string, number>
}

interface Configuration {
  provider: Provider
  compute: { size: string; instances: number } | null
  storage: { tier: string; size_gb: number } | null
  database: { size: string; instances: number } | null
}

const PROVIDER_INFO: Record<Provider, { name: string; color: string; bgColor: string }> = {
  aws: { name: "AWS", color: "#FF9900", bgColor: "bg-orange-500/10" },
  gcp: { name: "Google Cloud", color: "#4285F4", bgColor: "bg-blue-500/10" },
  azure: { name: "Microsoft Azure", color: "#0078D4", bgColor: "bg-sky-500/10" },
}

const COMPUTE_SIZES = [
  { value: "small", label: "Small (2 vCPU, 2GB)" },
  { value: "medium", label: "Medium (2 vCPU, 4GB)" },
  { value: "large", label: "Large (2 vCPU, 8GB)" },
  { value: "xlarge", label: "X-Large (4 vCPU, 16GB)" },
  { value: "2xlarge", label: "2X-Large (8 vCPU, 32GB)" },
]

const STORAGE_TIERS: Record<Provider, { value: string; label: string }[]> = {
  aws: [
    { value: "standard", label: "S3 Standard" },
    { value: "infrequent", label: "S3 Infrequent Access" },
    { value: "glacier", label: "S3 Glacier" },
  ],
  gcp: [
    { value: "standard", label: "Cloud Storage Standard" },
    { value: "nearline", label: "Cloud Storage Nearline" },
    { value: "coldline", label: "Cloud Storage Coldline" },
  ],
  azure: [
    { value: "hot", label: "Blob Storage Hot" },
    { value: "cool", label: "Blob Storage Cool" },
    { value: "archive", label: "Blob Storage Archive" },
  ],
}

const DATABASE_SIZES = [
  { value: "small", label: "Small (1-2 vCPU)" },
  { value: "medium", label: "Medium (2 vCPU)" },
  { value: "large", label: "Large (4 vCPU)" },
  { value: "xlarge", label: "X-Large (8 vCPU)" },
]

export default function CloudCostCalculator() {
  const [config, setConfig] = useState<Configuration>({
    provider: "aws",
    compute: { size: "medium", instances: 2 },
    storage: { tier: "standard", size_gb: 500 },
    database: { size: "medium", instances: 1 },
  })

  const [costResult, setCostResult] = useState<CostResult | null>(null)
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"configure" | "results">("configure")

  const calculateCosts = useCallback(async () => {
    setIsLoading(true)
    try {
      // Calculate single provider cost
      const costResponse = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      })
      const costData = await costResponse.json()
      setCostResult(costData)

      // Get comparison across all providers
      const params = new URLSearchParams({
        compute_size: config.compute?.size || "medium",
        compute_instances: String(config.compute?.instances || 1),
        storage_tier: config.storage?.tier || "standard",
        storage_gb: String(config.storage?.size_gb || 100),
        db_size: config.database?.size || "medium",
        db_instances: String(config.database?.instances || 1),
      })

      const compareResponse = await fetch(`/api/compare?${params}`, {
        method: "POST",
      })
      const compareData = await compareResponse.json()
      setComparisonResult(compareData)
      setActiveTab("results")
    } catch (error) {
      console.error("[v0] Error calculating costs:", error)
    } finally {
      setIsLoading(false)
    }
  }, [config])

  const chartData = comparisonResult
    ? Object.entries(comparisonResult.comparison).map(([provider, cost]) => ({
        provider: PROVIDER_INFO[provider as Provider].name,
        monthly: cost.monthly,
        color: PROVIDER_INFO[provider as Provider].color,
        isCheapest: provider === comparisonResult.cheapest.provider,
      }))
    : []

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b-2 border-foreground">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border-2 border-foreground bg-primary">
              <Cloud className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">CloudCost</h1>
              <p className="text-xs text-muted-foreground">Cloud Infrastructure Calculator</p>
            </div>
          </div>
          <Badge variant="outline" className="border-2 border-foreground font-mono text-xs">
            Python + Next.js
          </Badge>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "configure" | "results")}>
          <TabsList className="mb-6 w-full justify-start border-2 border-foreground bg-card p-1">
            <TabsTrigger
              value="configure"
              className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Calculator className="h-4 w-4" />
              Configure
            </TabsTrigger>
            <TabsTrigger
              value="results"
              className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              disabled={!costResult}
            >
              <TrendingDown className="h-4 w-4" />
              Results
            </TabsTrigger>
          </TabsList>

          <TabsContent value="configure" className="space-y-6">
            {/* Provider Selection */}
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                <span className="flex h-6 w-6 items-center justify-center border-2 border-foreground bg-primary text-xs text-primary-foreground">
                  1
                </span>
                Select Provider
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {(Object.keys(PROVIDER_INFO) as Provider[]).map((provider) => (
                  <button
                    key={provider}
                    onClick={() =>
                      setConfig({
                        ...config,
                        provider,
                        storage: { ...config.storage!, tier: STORAGE_TIERS[provider][0].value },
                      })
                    }
                    className={`group relative border-2 p-4 text-left transition-all ${
                      config.provider === provider
                        ? "border-primary bg-primary/5"
                        : "border-foreground/20 hover:border-foreground/50"
                    }`}
                  >
                    {config.provider === provider && (
                      <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center bg-primary">
                        <Check className="h-3 w-3 text-primary-foreground" />
                      </div>
                    )}
                    <div
                      className={`mb-2 flex h-10 w-10 items-center justify-center border-2 ${
                        config.provider === provider ? "border-primary" : "border-foreground/30"
                      } ${PROVIDER_INFO[provider].bgColor}`}
                    >
                      <span
                        className="text-sm font-bold"
                        style={{ color: PROVIDER_INFO[provider].color }}
                      >
                        {PROVIDER_INFO[provider].name.charAt(0)}
                      </span>
                    </div>
                    <p className="font-semibold">{PROVIDER_INFO[provider].name}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Service Configuration */}
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                <span className="flex h-6 w-6 items-center justify-center border-2 border-foreground bg-primary text-xs text-primary-foreground">
                  2
                </span>
                Configure Services
              </h2>

              <div className="grid gap-6 lg:grid-cols-3">
                {/* Compute */}
                <Card className="border-2 border-foreground">
                  <CardHeader className="border-b-2 border-foreground pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Server className="h-4 w-4 text-primary" />
                      Compute
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wide">
                        Instance Size
                      </Label>
                      <Select
                        value={config.compute?.size || "medium"}
                        onValueChange={(v) =>
                          setConfig({ ...config, compute: { ...config.compute!, size: v } })
                        }
                      >
                        <SelectTrigger className="border-2 border-foreground">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {COMPUTE_SIZES.map((size) => (
                            <SelectItem key={size.value} value={size.value}>
                              {size.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold uppercase tracking-wide">
                          Instances
                        </Label>
                        <span className="font-mono text-sm font-bold">
                          {config.compute?.instances || 1}
                        </span>
                      </div>
                      <Slider
                        value={[config.compute?.instances || 1]}
                        onValueChange={([v]) =>
                          setConfig({ ...config, compute: { ...config.compute!, instances: v } })
                        }
                        min={1}
                        max={20}
                        step={1}
                        className="py-2"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Storage */}
                <Card className="border-2 border-foreground">
                  <CardHeader className="border-b-2 border-foreground pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <HardDrive className="h-4 w-4 text-primary" />
                      Storage
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wide">
                        Storage Tier
                      </Label>
                      <Select
                        value={config.storage?.tier || "standard"}
                        onValueChange={(v) =>
                          setConfig({ ...config, storage: { ...config.storage!, tier: v } })
                        }
                      >
                        <SelectTrigger className="border-2 border-foreground">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STORAGE_TIERS[config.provider].map((tier) => (
                            <SelectItem key={tier.value} value={tier.value}>
                              {tier.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold uppercase tracking-wide">
                          Size (GB)
                        </Label>
                        <span className="font-mono text-sm font-bold">
                          {config.storage?.size_gb || 100} GB
                        </span>
                      </div>
                      <Slider
                        value={[config.storage?.size_gb || 100]}
                        onValueChange={([v]) =>
                          setConfig({ ...config, storage: { ...config.storage!, size_gb: v } })
                        }
                        min={10}
                        max={10000}
                        step={10}
                        className="py-2"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Database */}
                <Card className="border-2 border-foreground">
                  <CardHeader className="border-b-2 border-foreground pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Database className="h-4 w-4 text-primary" />
                      Database
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase tracking-wide">
                        Instance Size
                      </Label>
                      <Select
                        value={config.database?.size || "medium"}
                        onValueChange={(v) =>
                          setConfig({ ...config, database: { ...config.database!, size: v } })
                        }
                      >
                        <SelectTrigger className="border-2 border-foreground">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DATABASE_SIZES.map((size) => (
                            <SelectItem key={size.value} value={size.value}>
                              {size.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold uppercase tracking-wide">
                          Instances
                        </Label>
                        <span className="font-mono text-sm font-bold">
                          {config.database?.instances || 1}
                        </span>
                      </div>
                      <Slider
                        value={[config.database?.instances || 1]}
                        onValueChange={([v]) =>
                          setConfig({ ...config, database: { ...config.database!, instances: v } })
                        }
                        min={1}
                        max={10}
                        step={1}
                        className="py-2"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* Calculate Button */}
            <div className="flex justify-center pt-4">
              <Button
                onClick={calculateCosts}
                disabled={isLoading}
                size="lg"
                className="gap-2 border-2 border-foreground bg-primary px-8 text-primary-foreground hover:bg-primary/90"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Calculating...
                  </>
                ) : (
                  <>
                    <Calculator className="h-4 w-4" />
                    Calculate Costs
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {costResult && comparisonResult && (
              <>
                {/* Provider Comparison Chart */}
                <Card className="border-2 border-foreground">
                  <CardHeader className="border-b-2 border-foreground">
                    <CardTitle className="flex items-center gap-2">
                      <TrendingDown className="h-5 w-5 text-primary" />
                      Provider Comparison
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical">
                          <XAxis type="number" tickFormatter={(v) => `$${v}`} />
                          <YAxis type="category" dataKey="provider" width={100} />
                          <Tooltip
                            formatter={(value: number) => [`$${value.toFixed(2)}/mo`, "Cost"]}
                            contentStyle={{
                              border: "2px solid var(--foreground)",
                              borderRadius: 0,
                            }}
                          />
                          <Bar dataKey="monthly" radius={0}>
                            {chartData.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={entry.color}
                                stroke="var(--foreground)"
                                strokeWidth={2}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Best Value Badge */}
                    <div className="mt-4 flex items-center justify-center gap-2 border-t-2 border-foreground pt-4">
                      <Badge className="gap-1 border-2 border-foreground bg-primary px-3 py-1 text-primary-foreground">
                        <Check className="h-3 w-3" />
                        Best Value: {PROVIDER_INFO[comparisonResult.cheapest.provider as Provider].name}
                      </Badge>
                      <span className="font-mono text-lg font-bold">
                        ${comparisonResult.cheapest.monthly.toFixed(2)}/mo
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Cost Breakdown */}
                <Card className="border-2 border-foreground">
                  <CardHeader className="border-b-2 border-foreground">
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        Cost Breakdown - {PROVIDER_INFO[config.provider].name}
                      </span>
                      <div className="text-right">
                        <p className="font-mono text-2xl font-bold text-primary">
                          ${costResult.total_monthly.toFixed(2)}
                          <span className="text-sm font-normal text-muted-foreground">/mo</span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          ${costResult.total_yearly.toFixed(2)}/year
                        </p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="divide-y-2 divide-foreground/20 pt-0">
                    {costResult.breakdown.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between py-4">
                        <div>
                          <p className="font-semibold">{item.service}</p>
                          <p className="text-sm text-muted-foreground">{item.name}</p>
                          <div className="mt-1 flex flex-wrap gap-2">
                            {Object.entries(item.details).map(([key, value]) => (
                              <Badge
                                key={key}
                                variant="outline"
                                className="border border-foreground/30 text-xs"
                              >
                                {key.replace(/_/g, " ")}: {value}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <p className="font-mono text-lg font-bold">
                          ${item.monthly_cost.toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Savings Comparison */}
                <Card className="border-2 border-foreground">
                  <CardHeader className="border-b-2 border-foreground">
                    <CardTitle>Potential Savings</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                      {Object.entries(comparisonResult.comparison).map(([provider, cost]) => {
                        const saving = comparisonResult.savings[provider]
                        const isCheapest = provider === comparisonResult.cheapest.provider
                        return (
                          <div
                            key={provider}
                            className={`border-2 p-4 ${
                              isCheapest ? "border-primary bg-primary/5" : "border-foreground/30"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <div
                                className={`flex h-8 w-8 items-center justify-center border-2 ${
                                  isCheapest ? "border-primary" : "border-foreground/30"
                                } ${PROVIDER_INFO[provider as Provider].bgColor}`}
                              >
                                <span
                                  className="text-xs font-bold"
                                  style={{ color: PROVIDER_INFO[provider as Provider].color }}
                                >
                                  {PROVIDER_INFO[provider as Provider].name.charAt(0)}
                                </span>
                              </div>
                              <span className="font-semibold">
                                {PROVIDER_INFO[provider as Provider].name}
                              </span>
                            </div>
                            <p className="mt-2 font-mono text-xl font-bold">
                              ${cost.monthly.toFixed(2)}
                              <span className="text-sm font-normal text-muted-foreground">/mo</span>
                            </p>
                            {isCheapest ? (
                              <Badge className="mt-2 gap-1 bg-primary text-primary-foreground">
                                <Check className="h-3 w-3" /> Best Value
                              </Badge>
                            ) : (
                              <p className="mt-2 text-sm text-muted-foreground">
                                +${saving.toFixed(2)} vs cheapest
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Reconfigure Button */}
                <div className="flex justify-center">
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab("configure")}
                    className="gap-2 border-2 border-foreground"
                  >
                    <Calculator className="h-4 w-4" />
                    Reconfigure
                  </Button>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-12 border-t-2 border-foreground pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            * Estimates based on US regions with standard on-demand pricing.
            <br />
            Actual costs may vary based on discounts, reserved instances, and usage patterns.
          </p>
        </footer>
      </main>
    </div>
  )
}
