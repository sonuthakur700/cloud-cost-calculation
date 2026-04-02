"use client"

import { useState, useMemo } from "react"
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
import {
  type CloudProvider,
  computePricing,
  storagePricing,
  databasePricing,
  calculateMonthlyCost,
  providerNames,
} from "@/lib/cloud-pricing"
import { Server, HardDrive, Database, Cloud } from "lucide-react"

interface ResourceConfig {
  computeInstances: number
  computeTier: number
  storageGb: number
  storageTier: number
  databaseInstances: number
  databaseTier: number
  databaseStorageGb: number
}

export function CloudCalculator() {
  const [config, setConfig] = useState<ResourceConfig>({
    computeInstances: 2,
    computeTier: 3,
    storageGb: 100,
    storageTier: 0,
    databaseInstances: 1,
    databaseTier: 2,
    databaseStorageGb: 50,
  })

  const providers: CloudProvider[] = ["aws", "gcp", "azure"]

  const costs = useMemo(() => {
    return providers.map((provider) => ({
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
  }, [config])

  const lowestCost = Math.min(...costs.map((c) => c.cost))

  return (
    <div className="space-y-8">
      {/* Resource Configuration */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Compute */}
        <Card className="border-border/50 bg-card">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Server className="h-5 w-5 text-primary" />
              Compute
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-muted-foreground">Instances</Label>
                <span className="text-sm font-medium tabular-nums">
                  {config.computeInstances}
                </span>
              </div>
              <Slider
                value={[config.computeInstances]}
                onValueChange={([value]) =>
                  setConfig((c) => ({ ...c, computeInstances: value }))
                }
                min={1}
                max={20}
                step={1}
                className="w-full"
              />
            </div>
            <div className="space-y-3">
              <Label className="text-muted-foreground">Instance Size</Label>
              <Select
                value={config.computeTier.toString()}
                onValueChange={(value) =>
                  setConfig((c) => ({ ...c, computeTier: parseInt(value) }))
                }
              >
                <SelectTrigger className="bg-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {computePricing.aws.map((tier, i) => (
                    <SelectItem key={i} value={i.toString()}>
                      {tier.vcpus} vCPU / {tier.memory} GB RAM
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Storage */}
        <Card className="border-border/50 bg-card">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <HardDrive className="h-5 w-5 text-primary" />
              Storage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-muted-foreground">Capacity</Label>
                <span className="text-sm font-medium tabular-nums">
                  {config.storageGb} GB
                </span>
              </div>
              <Slider
                value={[config.storageGb]}
                onValueChange={([value]) =>
                  setConfig((c) => ({ ...c, storageGb: value }))
                }
                min={10}
                max={1000}
                step={10}
                className="w-full"
              />
            </div>
            <div className="space-y-3">
              <Label className="text-muted-foreground">Storage Type</Label>
              <Select
                value={config.storageTier.toString()}
                onValueChange={(value) =>
                  setConfig((c) => ({ ...c, storageTier: parseInt(value) }))
                }
              >
                <SelectTrigger className="bg-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {storagePricing.aws.map((tier, i) => (
                    <SelectItem key={i} value={i.toString()}>
                      {tier.name.replace("S3 ", "").replace("EBS ", "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Database */}
        <Card className="border-border/50 bg-card">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Database className="h-5 w-5 text-primary" />
              Database
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-muted-foreground">Instances</Label>
                <span className="text-sm font-medium tabular-nums">
                  {config.databaseInstances}
                </span>
              </div>
              <Slider
                value={[config.databaseInstances]}
                onValueChange={([value]) =>
                  setConfig((c) => ({ ...c, databaseInstances: value }))
                }
                min={1}
                max={5}
                step={1}
                className="w-full"
              />
            </div>
            <div className="space-y-3">
              <Label className="text-muted-foreground">Database Tier</Label>
              <Select
                value={config.databaseTier.toString()}
                onValueChange={(value) =>
                  setConfig((c) => ({ ...c, databaseTier: parseInt(value) }))
                }
              >
                <SelectTrigger className="bg-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {databasePricing.aws.map((tier, i) => (
                    <SelectItem key={i} value={i.toString()}>
                      {tier.name.replace("RDS ", "").replace("db.", "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-muted-foreground">Storage</Label>
                <span className="text-sm font-medium tabular-nums">
                  {config.databaseStorageGb} GB
                </span>
              </div>
              <Slider
                value={[config.databaseStorageGb]}
                onValueChange={([value]) =>
                  setConfig((c) => ({ ...c, databaseStorageGb: value }))
                }
                min={10}
                max={500}
                step={10}
                className="w-full"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cost Comparison */}
      <Card className="border-border/50 bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Cloud className="h-5 w-5 text-primary" />
            Monthly Cost Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {costs.map(({ provider, cost }) => {
              const isLowest = cost === lowestCost
              return (
                <div
                  key={provider}
                  className={`relative rounded-lg border p-6 transition-all ${
                    isLowest
                      ? "border-primary bg-primary/5"
                      : "border-border/50 bg-secondary/30"
                  }`}
                >
                  {isLowest && (
                    <div className="absolute -top-3 left-4">
                      <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                        Recommended
                      </span>
                    </div>
                  )}
                  <div className="space-y-3">
                    <ProviderLogo provider={provider} />
                    <p className="text-sm text-muted-foreground">
                      {providerNames[provider]}
                    </p>
                    <p className="text-3xl font-semibold tracking-tight">
                      ${cost.toFixed(2)}
                      <span className="text-base font-normal text-muted-foreground">
                        /month
                      </span>
                    </p>
                    {!isLowest && (
                      <p className="text-sm text-muted-foreground">
                        +${(cost - lowestCost).toFixed(2)} more
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ProviderLogo({ provider }: { provider: CloudProvider }) {
  const logos: Record<CloudProvider, JSX.Element> = {
    aws: (
      <svg
        className="h-8 w-8"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M9.016 13.38c0 .39.042.707.118.943.084.236.193.497.336.783.051.084.076.168.076.244 0 .109-.067.21-.21.31l-.69.46c-.101.068-.193.101-.277.101-.109 0-.21-.05-.311-.16a3.21 3.21 0 01-.37-.48 8.136 8.136 0 01-.32-.604c-.807.952-1.82 1.427-3.04 1.427-.865 0-1.554-.243-2.06-.732-.504-.488-.757-1.14-.757-1.95 0-.866.302-1.565.916-2.094.613-.53 1.427-.791 2.454-.791.337 0 .69.025 1.058.076.37.05.75.126 1.15.21v-.742c0-.774-.16-1.314-.48-1.63-.327-.311-.882-.463-1.672-.463-.362 0-.732.042-1.11.134-.38.093-.748.21-1.11.362-.16.076-.277.118-.352.143a.52.52 0 01-.143.025c-.126 0-.185-.093-.185-.286v-.538c0-.151.017-.26.06-.327a.618.618 0 01.235-.193c.361-.185.798-.344 1.31-.48a6.117 6.117 0 011.613-.202c1.226 0 2.12.278 2.688.832.56.555.84 1.402.84 2.537v3.338h.008zm-4.2 1.571c.328 0 .664-.059 1.017-.177.352-.118.664-.336.926-.638.16-.19.277-.404.336-.646.06-.243.093-.538.093-.882v-.428c-.286-.067-.589-.118-.9-.16a7.497 7.497 0 00-.916-.06c-.672 0-1.16.135-1.478.412-.32.277-.48.664-.48 1.168 0 .479.126.84.386 1.084.253.26.614.327 1.016.327zm8.306 1.118c-.16 0-.27-.025-.337-.084-.068-.05-.126-.168-.177-.327l-1.972-6.485a1.58 1.58 0 01-.076-.345c0-.143.068-.218.21-.218h1.076c.168 0 .286.026.345.084.068.051.118.168.168.328l1.41 5.551 1.31-5.551c.043-.168.093-.277.16-.328.068-.05.193-.084.354-.084h.882c.168 0 .286.026.353.084.068.051.118.168.16.328l1.328 5.618 1.453-5.618c.05-.168.109-.277.168-.328.068-.05.185-.084.345-.084h1.025c.143 0 .218.068.218.218 0 .042-.008.084-.017.135a1.266 1.266 0 01-.059.218l-2.023 6.486c-.05.168-.11.277-.176.328-.068.05-.185.084-.337.084h-.949c-.168 0-.286-.026-.353-.084-.068-.06-.118-.168-.16-.337l-1.302-5.406-1.294 5.398c-.042.168-.093.277-.16.336-.067.06-.193.085-.352.085h-.95l.003.004zm13.29.26a5.54 5.54 0 01-1.277-.143 3.815 3.815 0 01-.975-.353c-.16-.092-.269-.185-.31-.277a.691.691 0 01-.06-.269v-.563c0-.193.068-.286.202-.286a.51.51 0 01.16.025c.05.017.126.05.21.084.286.126.597.227.924.295.336.067.664.101.999.101.53 0 .941-.093 1.227-.278.286-.185.437-.454.437-.799 0-.235-.076-.428-.227-.587-.151-.16-.437-.303-.857-.437l-1.226-.379c-.622-.193-1.084-.479-1.37-.857-.285-.37-.428-.79-.428-1.252 0-.361.076-.681.236-.958.16-.277.37-.52.638-.714.269-.202.572-.353.924-.463a3.91 3.91 0 011.11-.152c.194 0 .395.009.596.034.21.025.403.059.589.1.176.043.345.094.505.152.16.059.285.118.37.176.117.068.201.135.252.21.05.068.076.168.076.303v.52c0 .194-.068.295-.202.295a.92.92 0 01-.336-.101 4.075 4.075 0 00-1.697-.345c-.48 0-.857.076-1.118.236-.26.16-.395.404-.395.747 0 .235.084.436.252.596.168.16.479.319.925.462l1.201.378c.614.194 1.058.463 1.328.807.269.345.403.74.403 1.177 0 .37-.076.706-.219.999-.151.294-.353.547-.622.757-.269.218-.589.378-.958.496a4.29 4.29 0 01-1.236.168z"
          fill="#F90"
        />
        <path
          d="M27.086 22.21c-3.32 2.453-8.138 3.758-12.284 3.758-5.81 0-11.04-2.145-14.993-5.718-.312-.278-.034-.664.336-.445 4.27 2.479 9.54 3.976 14.993 3.976 3.673 0 7.718-.765 11.44-2.344.555-.252 1.025.361.508.773z"
          fill="#F90"
        />
        <path
          d="M28.543 20.538c-.42-.538-2.78-.26-3.849-.126-.32.042-.37-.244-.084-.454 1.882-1.32 4.975-.94 5.337-.496.361.446-.101 3.548-1.865 5.03-.269.227-.53.11-.412-.185.403-.999 1.294-3.229.873-3.769z"
          fill="#F90"
        />
      </svg>
    ),
    gcp: (
      <svg
        className="h-8 w-8"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M20.34 12.11l1.74-1.74.11-.74a9.38 9.38 0 00-15.2 3.21l.6-.08 3.48-.57.27-.28a5.38 5.38 0 019-1z"
          fill="#EA4335"
        />
        <path
          d="M26.45 12.84a9.38 9.38 0 00-2.83-4.56l-2.44 2.44a5.89 5.89 0 012.12 4.67v.59a2.95 2.95 0 110 5.89h-5.89l-.59.6v3.54l.59.59h5.89a6.43 6.43 0 003.15-12.06z"
          fill="#4285F4"
        />
        <path
          d="M11.52 26.6h5.89v-3.48h-5.89a2.95 2.95 0 01-1.22-.27l-.84.26-1.74 1.74-.21.64a6.4 6.4 0 003.97 1.11z"
          fill="#34A853"
        />
        <path
          d="M11.52 13.7a6.43 6.43 0 00-3.97 11.52l2.79-2.79a2.95 2.95 0 113.9-3.9l2.79-2.79a6.43 6.43 0 00-5.47-2.04z"
          fill="#FBBC05"
        />
      </svg>
    ),
    azure: (
      <svg
        className="h-8 w-8"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M11.214 5.5h8.643l-8.94 20.088a.929.929 0 01-.85.559H5.354a.929.929 0 01-.85-1.3L11.214 5.5z"
          fill="url(#azure-a)"
        />
        <path
          d="M22.143 18.847H11.571a.428.428 0 00-.292.74l6.857 6.429a.929.929 0 00.635.25h5.858l-2.486-7.419z"
          fill="#0078D4"
        />
        <path
          d="M11.214 5.5a.922.922 0 00-.852.58L4.514 24.857a.929.929 0 00.851 1.276h5.012a.957.957 0 00.75-.567l1.437-3.672 5.07 4.749a.94.94 0 00.604.223h5.832l-2.5-7.42-9.643.001 5.93-14.447H11.214z"
          fill="url(#azure-b)"
        />
        <path
          d="M20.786 5.853a.929.929 0 00-.643-.259h-8.714a.929.929 0 01.643.259l6.714 6.294a.929.929 0 01.286.672v10.667a.929.929 0 01-.286.672l-6.714 6.294a.929.929 0 00.643.259h8.714a.929.929 0 00.643-.259l6.714-6.294a.929.929 0 00.286-.672V12.82a.929.929 0 00-.286-.672l-6.714-6.294z"
          fill="url(#azure-c)"
        />
        <defs>
          <linearGradient
            id="azure-a"
            x1="13.536"
            y1="6.321"
            x2="6.179"
            y2="26.714"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#114A8B" />
            <stop offset="1" stopColor="#0669BC" />
          </linearGradient>
          <linearGradient
            id="azure-b"
            x1="17.893"
            y1="15.732"
            x2="15.679"
            y2="16.429"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopOpacity=".3" />
            <stop offset=".071" stopOpacity=".2" />
            <stop offset=".321" stopOpacity=".1" />
            <stop offset=".623" stopOpacity=".05" />
            <stop offset="1" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id="azure-c"
            x1="16.786"
            y1="5.5"
            x2="23.286"
            y2="25.5"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#3CCBF4" />
            <stop offset="1" stopColor="#2892DF" />
          </linearGradient>
        </defs>
      </svg>
    ),
  }

  return logos[provider]
}
