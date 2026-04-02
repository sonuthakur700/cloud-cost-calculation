export type CloudProvider = 'aws' | 'gcp' | 'azure'

export interface PricingTier {
  name: string
  hourlyRate: number
  vcpus: number
  memory: number // GB
}

export interface StoragePricing {
  perGbMonth: number
  name: string
}

export interface DatabasePricing {
  name: string
  hourlyRate: number
  storage: number // GB included
  storagePerGb: number
}

// Compute pricing (per hour)
export const computePricing: Record<CloudProvider, PricingTier[]> = {
  aws: [
    { name: 't3.micro', hourlyRate: 0.0104, vcpus: 2, memory: 1 },
    { name: 't3.small', hourlyRate: 0.0208, vcpus: 2, memory: 2 },
    { name: 't3.medium', hourlyRate: 0.0416, vcpus: 2, memory: 4 },
    { name: 't3.large', hourlyRate: 0.0832, vcpus: 2, memory: 8 },
    { name: 'm5.large', hourlyRate: 0.096, vcpus: 2, memory: 8 },
    { name: 'm5.xlarge', hourlyRate: 0.192, vcpus: 4, memory: 16 },
    { name: 'm5.2xlarge', hourlyRate: 0.384, vcpus: 8, memory: 32 },
    { name: 'c5.large', hourlyRate: 0.085, vcpus: 2, memory: 4 },
    { name: 'c5.xlarge', hourlyRate: 0.17, vcpus: 4, memory: 8 },
  ],
  gcp: [
    { name: 'e2-micro', hourlyRate: 0.0084, vcpus: 2, memory: 1 },
    { name: 'e2-small', hourlyRate: 0.0168, vcpus: 2, memory: 2 },
    { name: 'e2-medium', hourlyRate: 0.0336, vcpus: 2, memory: 4 },
    { name: 'e2-standard-2', hourlyRate: 0.067, vcpus: 2, memory: 8 },
    { name: 'e2-standard-4', hourlyRate: 0.134, vcpus: 4, memory: 16 },
    { name: 'e2-standard-8', hourlyRate: 0.268, vcpus: 8, memory: 32 },
    { name: 'n2-standard-2', hourlyRate: 0.097, vcpus: 2, memory: 8 },
    { name: 'c2-standard-4', hourlyRate: 0.168, vcpus: 4, memory: 16 },
    { name: 'c2-standard-8', hourlyRate: 0.336, vcpus: 8, memory: 32 },
  ],
  azure: [
    { name: 'B1s', hourlyRate: 0.0104, vcpus: 1, memory: 1 },
    { name: 'B1ms', hourlyRate: 0.0207, vcpus: 1, memory: 2 },
    { name: 'B2s', hourlyRate: 0.0416, vcpus: 2, memory: 4 },
    { name: 'B2ms', hourlyRate: 0.0832, vcpus: 2, memory: 8 },
    { name: 'D2s v3', hourlyRate: 0.096, vcpus: 2, memory: 8 },
    { name: 'D4s v3', hourlyRate: 0.192, vcpus: 4, memory: 16 },
    { name: 'D8s v3', hourlyRate: 0.384, vcpus: 8, memory: 32 },
    { name: 'F2s v2', hourlyRate: 0.085, vcpus: 2, memory: 4 },
    { name: 'F4s v2', hourlyRate: 0.169, vcpus: 4, memory: 8 },
  ],
}

// Storage pricing (per GB per month)
export const storagePricing: Record<CloudProvider, StoragePricing[]> = {
  aws: [
    { name: 'S3 Standard', perGbMonth: 0.023 },
    { name: 'S3 Infrequent Access', perGbMonth: 0.0125 },
    { name: 'S3 Glacier', perGbMonth: 0.004 },
    { name: 'EBS gp3', perGbMonth: 0.08 },
    { name: 'EBS io1', perGbMonth: 0.125 },
  ],
  gcp: [
    { name: 'Cloud Storage Standard', perGbMonth: 0.02 },
    { name: 'Cloud Storage Nearline', perGbMonth: 0.01 },
    { name: 'Cloud Storage Coldline', perGbMonth: 0.004 },
    { name: 'Persistent Disk SSD', perGbMonth: 0.17 },
    { name: 'Persistent Disk Balanced', perGbMonth: 0.1 },
  ],
  azure: [
    { name: 'Blob Hot', perGbMonth: 0.0184 },
    { name: 'Blob Cool', perGbMonth: 0.01 },
    { name: 'Blob Archive', perGbMonth: 0.00099 },
    { name: 'Premium SSD', perGbMonth: 0.132 },
    { name: 'Standard SSD', perGbMonth: 0.075 },
  ],
}

// Database pricing (per hour)
export const databasePricing: Record<CloudProvider, DatabasePricing[]> = {
  aws: [
    { name: 'RDS db.t3.micro', hourlyRate: 0.017, storage: 20, storagePerGb: 0.115 },
    { name: 'RDS db.t3.small', hourlyRate: 0.034, storage: 20, storagePerGb: 0.115 },
    { name: 'RDS db.t3.medium', hourlyRate: 0.068, storage: 20, storagePerGb: 0.115 },
    { name: 'RDS db.m5.large', hourlyRate: 0.171, storage: 20, storagePerGb: 0.115 },
    { name: 'Aurora Serverless v2', hourlyRate: 0.12, storage: 10, storagePerGb: 0.1 },
  ],
  gcp: [
    { name: 'Cloud SQL db-f1-micro', hourlyRate: 0.0105, storage: 10, storagePerGb: 0.17 },
    { name: 'Cloud SQL db-g1-small', hourlyRate: 0.025, storage: 10, storagePerGb: 0.17 },
    { name: 'Cloud SQL db-n1-standard-1', hourlyRate: 0.051, storage: 10, storagePerGb: 0.17 },
    { name: 'Cloud SQL db-n1-standard-2', hourlyRate: 0.102, storage: 10, storagePerGb: 0.17 },
    { name: 'AlloyDB', hourlyRate: 0.16, storage: 10, storagePerGb: 0.15 },
  ],
  azure: [
    { name: 'SQL Database Basic', hourlyRate: 0.007, storage: 2, storagePerGb: 0.115 },
    { name: 'SQL Database S0', hourlyRate: 0.02, storage: 250, storagePerGb: 0.115 },
    { name: 'SQL Database S1', hourlyRate: 0.04, storage: 250, storagePerGb: 0.115 },
    { name: 'SQL Database S2', hourlyRate: 0.10, storage: 250, storagePerGb: 0.115 },
    { name: 'Cosmos DB Serverless', hourlyRate: 0.25, storage: 0, storagePerGb: 0.25 },
  ],
}

export const providerColors: Record<CloudProvider, string> = {
  aws: 'oklch(0.70 0.18 45)',
  gcp: 'oklch(0.65 0.15 280)',
  azure: 'oklch(0.70 0.15 220)',
}

export const providerNames: Record<CloudProvider, string> = {
  aws: 'Amazon Web Services',
  gcp: 'Google Cloud Platform',
  azure: 'Microsoft Azure',
}

export function calculateMonthlyCost(
  provider: CloudProvider,
  computeInstances: number,
  computeTier: number,
  storageGb: number,
  storageTier: number,
  databaseInstances: number,
  databaseTier: number,
  databaseStorageGb: number
): number {
  const hoursPerMonth = 730

  const compute = computePricing[provider][computeTier]
  const storage = storagePricing[provider][storageTier]
  const database = databasePricing[provider][databaseTier]

  const computeCost = compute.hourlyRate * hoursPerMonth * computeInstances
  const storageCost = storage.perGbMonth * storageGb
  const databaseComputeCost = database.hourlyRate * hoursPerMonth * databaseInstances
  const databaseStorageCost = Math.max(0, databaseStorageGb - database.storage) * database.storagePerGb * databaseInstances

  return computeCost + storageCost + databaseComputeCost + databaseStorageCost
}

// API-compatible types and functions
export interface CostBreakdown {
  service: string
  name: string
  monthly_cost: number
  details: Record<string, number | string>
}

export interface CostResult {
  provider: string
  breakdown: CostBreakdown[]
  total_monthly: number
  total_yearly: number
}

export interface Configuration {
  provider: CloudProvider
  compute?: { size: string; instances: number } | null
  storage?: { tier: string; size_gb: number } | null
  database?: { size: string; instances: number } | null
}

const HOURS_PER_MONTH = 730

const computeSizeMap: Record<string, number> = {
  small: 1,
  medium: 2,
  large: 3,
  xlarge: 5,
  "2xlarge": 6,
}

const storageTierMap: Record<string, number> = {
  standard: 0,
  infrequent: 1,
  glacier: 2,
  nearline: 1,
  coldline: 2,
  hot: 0,
  cool: 1,
  archive: 2,
}

const dbSizeMap: Record<string, number> = {
  small: 1,
  medium: 2,
  large: 3,
  xlarge: 4,
}

export function calculateCosts(config: Configuration): CostResult {
  const provider = config.provider
  const breakdown: CostBreakdown[] = []
  let total = 0

  // Calculate compute costs
  if (config.compute) {
    const tierIndex = computeSizeMap[config.compute.size] || 2
    const compute = computePricing[provider][tierIndex]
    if (compute) {
      const monthlyCost = compute.hourlyRate * HOURS_PER_MONTH * config.compute.instances
      breakdown.push({
        service: "Compute",
        name: compute.name,
        monthly_cost: Math.round(monthlyCost * 100) / 100,
        details: {
          vcpu: compute.vcpus,
          memory_gb: compute.memory,
          instances: config.compute.instances,
          hourly_rate: compute.hourlyRate,
        },
      })
      total += monthlyCost
    }
  }

  // Calculate storage costs
  if (config.storage) {
    const tierIndex = storageTierMap[config.storage.tier] || 0
    const storage = storagePricing[provider][tierIndex]
    if (storage) {
      const monthlyCost = storage.perGbMonth * config.storage.size_gb
      breakdown.push({
        service: "Storage",
        name: storage.name,
        monthly_cost: Math.round(monthlyCost * 100) / 100,
        details: {
          size_gb: config.storage.size_gb,
          price_per_gb: storage.perGbMonth,
        },
      })
      total += monthlyCost
    }
  }

  // Calculate database costs
  if (config.database) {
    const tierIndex = dbSizeMap[config.database.size] || 2
    const database = databasePricing[provider][tierIndex]
    if (database) {
      const monthlyCost = database.hourlyRate * HOURS_PER_MONTH * config.database.instances
      breakdown.push({
        service: "Database",
        name: database.name,
        monthly_cost: Math.round(monthlyCost * 100) / 100,
        details: {
          instances: config.database.instances,
          hourly_rate: database.hourlyRate,
        },
      })
      total += monthlyCost
    }
  }

  return {
    provider,
    breakdown,
    total_monthly: Math.round(total * 100) / 100,
    total_yearly: Math.round(total * 12 * 100) / 100,
  }
}

export function compareProviders(
  computeSize: string,
  computeInstances: number,
  storageTier: string,
  storageGb: number,
  dbSize: string,
  dbInstances: number
) {
  const providers: CloudProvider[] = ["aws", "gcp", "azure"]
  const results: Record<string, { monthly: number; yearly: number }> = {}

  for (const provider of providers) {
    const config: Configuration = {
      provider,
      compute: { size: computeSize, instances: computeInstances },
      storage: { tier: storageTier, size_gb: storageGb },
      database: { size: dbSize, instances: dbInstances },
    }
    const result = calculateCosts(config)
    results[provider] = {
      monthly: result.total_monthly,
      yearly: result.total_yearly,
    }
  }

  // Find cheapest
  const cheapestEntry = Object.entries(results).reduce((min, curr) =>
    curr[1].monthly < min[1].monthly ? curr : min
  )

  const savings: Record<string, number> = {}
  for (const [provider, cost] of Object.entries(results)) {
    savings[provider] = Math.round((cost.monthly - cheapestEntry[1].monthly) * 100) / 100
  }

  return {
    comparison: results,
    cheapest: { provider: cheapestEntry[0], ...cheapestEntry[1] },
    savings,
  }
}
