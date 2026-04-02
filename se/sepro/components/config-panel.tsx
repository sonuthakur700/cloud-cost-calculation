"use client"

import type { ResourceConfig } from "@/app/page"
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
import { computePricing, storagePricing, databasePricing } from "@/lib/cloud-pricing"
import { Server, HardDrive, Database, Settings } from "lucide-react"

interface ConfigPanelProps {
  config: ResourceConfig
  setConfig: React.Dispatch<React.SetStateAction<ResourceConfig>>
}

export function ConfigPanel({ config, setConfig }: ConfigPanelProps) {
  return (
    <Card className="sticky top-20 border-border/40 bg-card/50">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Settings className="h-4 w-4 text-muted-foreground" />
          Resource Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Compute Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-orange-500/10">
              <Server className="h-3.5 w-3.5 text-orange-400" />
            </div>
            <h3 className="text-sm font-medium">Compute</h3>
          </div>
          
          <div className="space-y-4 pl-9">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs text-muted-foreground">Instances</Label>
                <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium tabular-nums">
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
            
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Instance Size</Label>
              <Select
                value={config.computeTier.toString()}
                onValueChange={(value) =>
                  setConfig((c) => ({ ...c, computeTier: parseInt(value) }))
                }
              >
                <SelectTrigger className="h-9 bg-secondary/50 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {computePricing.aws.map((tier, i) => (
                    <SelectItem key={i} value={i.toString()} className="text-xs">
                      {tier.vcpus} vCPU / {tier.memory} GB
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Storage Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-500/10">
              <HardDrive className="h-3.5 w-3.5 text-blue-400" />
            </div>
            <h3 className="text-sm font-medium">Storage</h3>
          </div>
          
          <div className="space-y-4 pl-9">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs text-muted-foreground">Capacity</Label>
                <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium tabular-nums">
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
            
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Storage Type</Label>
              <Select
                value={config.storageTier.toString()}
                onValueChange={(value) =>
                  setConfig((c) => ({ ...c, storageTier: parseInt(value) }))
                }
              >
                <SelectTrigger className="h-9 bg-secondary/50 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {storagePricing.aws.map((tier, i) => (
                    <SelectItem key={i} value={i.toString()} className="text-xs">
                      {tier.name.replace("S3 ", "").replace("EBS ", "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Database Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/10">
              <Database className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <h3 className="text-sm font-medium">Database</h3>
          </div>
          
          <div className="space-y-4 pl-9">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs text-muted-foreground">Instances</Label>
                <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium tabular-nums">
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
            
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Database Tier</Label>
              <Select
                value={config.databaseTier.toString()}
                onValueChange={(value) =>
                  setConfig((c) => ({ ...c, databaseTier: parseInt(value) }))
                }
              >
                <SelectTrigger className="h-9 bg-secondary/50 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {databasePricing.aws.map((tier, i) => (
                    <SelectItem key={i} value={i.toString()} className="text-xs">
                      {tier.name.replace("RDS ", "").replace("db.", "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs text-muted-foreground">DB Storage</Label>
                <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium tabular-nums">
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
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
