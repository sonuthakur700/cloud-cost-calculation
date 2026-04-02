"""
Cloud Cost Calculator - Python Implementation

This script calculates and compares cloud infrastructure costs
across AWS, GCP, and Azure providers.

Usage:
    uv run scripts/cloud_cost_calculator.py
"""

from dataclasses import dataclass
from typing import Literal

Provider = Literal["aws", "gcp", "azure"]
ComputeSize = Literal["small", "medium", "large", "xlarge", "2xlarge"]
DatabaseSize = Literal["small", "medium", "large", "xlarge"]

HOURS_PER_MONTH = 730

# Cloud provider pricing data (simplified estimates in USD)
PRICING_DATA = {
    "aws": {
        "compute": {
            "small": {"name": "t3.small", "vcpu": 2, "memory": 2, "price_hourly": 0.0208},
            "medium": {"name": "t3.medium", "vcpu": 2, "memory": 4, "price_hourly": 0.0416},
            "large": {"name": "t3.large", "vcpu": 2, "memory": 8, "price_hourly": 0.0832},
            "xlarge": {"name": "t3.xlarge", "vcpu": 4, "memory": 16, "price_hourly": 0.1664},
            "2xlarge": {"name": "t3.2xlarge", "vcpu": 8, "memory": 32, "price_hourly": 0.3328},
        },
        "storage": {
            "standard": {"name": "S3 Standard", "price_gb_month": 0.023},
            "infrequent": {"name": "S3 Infrequent Access", "price_gb_month": 0.0125},
            "glacier": {"name": "S3 Glacier", "price_gb_month": 0.004},
        },
        "database": {
            "small": {"name": "db.t3.small", "vcpu": 2, "memory": 2, "price_hourly": 0.034},
            "medium": {"name": "db.t3.medium", "vcpu": 2, "memory": 4, "price_hourly": 0.068},
            "large": {"name": "db.r5.large", "vcpu": 2, "memory": 16, "price_hourly": 0.24},
            "xlarge": {"name": "db.r5.xlarge", "vcpu": 4, "memory": 32, "price_hourly": 0.48},
        },
    },
    "gcp": {
        "compute": {
            "small": {"name": "e2-small", "vcpu": 2, "memory": 2, "price_hourly": 0.0168},
            "medium": {"name": "e2-medium", "vcpu": 2, "memory": 4, "price_hourly": 0.0335},
            "large": {"name": "e2-standard-2", "vcpu": 2, "memory": 8, "price_hourly": 0.067},
            "xlarge": {"name": "e2-standard-4", "vcpu": 4, "memory": 16, "price_hourly": 0.134},
            "2xlarge": {"name": "e2-standard-8", "vcpu": 8, "memory": 32, "price_hourly": 0.268},
        },
        "storage": {
            "standard": {"name": "Cloud Storage Standard", "price_gb_month": 0.02},
            "nearline": {"name": "Cloud Storage Nearline", "price_gb_month": 0.01},
            "coldline": {"name": "Cloud Storage Coldline", "price_gb_month": 0.004},
        },
        "database": {
            "small": {"name": "db-g1-small", "vcpu": 1, "memory": 1.7, "price_hourly": 0.025},
            "medium": {"name": "db-custom-2-4096", "vcpu": 2, "memory": 4, "price_hourly": 0.056},
            "large": {"name": "db-custom-4-16384", "vcpu": 4, "memory": 16, "price_hourly": 0.192},
            "xlarge": {"name": "db-custom-8-32768", "vcpu": 8, "memory": 32, "price_hourly": 0.384},
        },
    },
    "azure": {
        "compute": {
            "small": {"name": "B2s", "vcpu": 2, "memory": 4, "price_hourly": 0.0416},
            "medium": {"name": "B2ms", "vcpu": 2, "memory": 8, "price_hourly": 0.0832},
            "large": {"name": "D2s_v3", "vcpu": 2, "memory": 8, "price_hourly": 0.096},
            "xlarge": {"name": "D4s_v3", "vcpu": 4, "memory": 16, "price_hourly": 0.192},
            "2xlarge": {"name": "D8s_v3", "vcpu": 8, "memory": 32, "price_hourly": 0.384},
        },
        "storage": {
            "hot": {"name": "Blob Storage Hot", "price_gb_month": 0.0184},
            "cool": {"name": "Blob Storage Cool", "price_gb_month": 0.01},
            "archive": {"name": "Blob Storage Archive", "price_gb_month": 0.00099},
        },
        "database": {
            "small": {"name": "B_Gen5_1", "vcpu": 1, "memory": 2, "price_hourly": 0.034},
            "medium": {"name": "B_Gen5_2", "vcpu": 2, "memory": 4, "price_hourly": 0.068},
            "large": {"name": "GP_Gen5_4", "vcpu": 4, "memory": 20, "price_hourly": 0.266},
            "xlarge": {"name": "GP_Gen5_8", "vcpu": 8, "memory": 40, "price_hourly": 0.532},
        },
    },
}


@dataclass
class CostBreakdown:
    service: str
    name: str
    monthly_cost: float
    details: dict


@dataclass
class CostResult:
    provider: str
    breakdown: list[CostBreakdown]
    total_monthly: float
    total_yearly: float


def calculate_costs(
    provider: Provider,
    compute_size: ComputeSize = "medium",
    compute_instances: int = 1,
    storage_tier: str = "standard",
    storage_gb: int = 100,
    db_size: DatabaseSize = "medium",
    db_instances: int = 1,
) -> CostResult:
    """Calculate cloud costs for a specific provider configuration."""
    pricing = PRICING_DATA[provider]
    breakdown = []
    total = 0.0

    # Calculate compute costs
    if compute_size in pricing["compute"]:
        compute_info = pricing["compute"][compute_size]
        monthly_cost = compute_info["price_hourly"] * HOURS_PER_MONTH * compute_instances
        breakdown.append(
            CostBreakdown(
                service="Compute",
                name=compute_info["name"],
                monthly_cost=round(monthly_cost, 2),
                details={
                    "vcpu": compute_info["vcpu"],
                    "memory_gb": compute_info["memory"],
                    "instances": compute_instances,
                    "hourly_rate": compute_info["price_hourly"],
                },
            )
        )
        total += monthly_cost

    # Calculate storage costs
    storage_keys = list(pricing["storage"].keys())
    mapped_tier = storage_tier if storage_tier in pricing["storage"] else storage_keys[0]
    storage_info = pricing["storage"][mapped_tier]
    monthly_cost = storage_info["price_gb_month"] * storage_gb
    breakdown.append(
        CostBreakdown(
            service="Storage",
            name=storage_info["name"],
            monthly_cost=round(monthly_cost, 2),
            details={
                "size_gb": storage_gb,
                "price_per_gb": storage_info["price_gb_month"],
            },
        )
    )
    total += monthly_cost

    # Calculate database costs
    if db_size in pricing["database"]:
        db_info = pricing["database"][db_size]
        monthly_cost = db_info["price_hourly"] * HOURS_PER_MONTH * db_instances
        breakdown.append(
            CostBreakdown(
                service="Database",
                name=db_info["name"],
                monthly_cost=round(monthly_cost, 2),
                details={
                    "vcpu": db_info["vcpu"],
                    "memory_gb": db_info["memory"],
                    "instances": db_instances,
                    "hourly_rate": db_info["price_hourly"],
                },
            )
        )
        total += monthly_cost

    return CostResult(
        provider=provider,
        breakdown=breakdown,
        total_monthly=round(total, 2),
        total_yearly=round(total * 12, 2),
    )


def compare_providers(
    compute_size: ComputeSize = "medium",
    compute_instances: int = 1,
    storage_tier: str = "standard",
    storage_gb: int = 100,
    db_size: DatabaseSize = "medium",
    db_instances: int = 1,
) -> dict:
    """Compare costs across all cloud providers."""
    providers: list[Provider] = ["aws", "gcp", "azure"]
    results = {}

    for provider in providers:
        result = calculate_costs(
            provider=provider,
            compute_size=compute_size,
            compute_instances=compute_instances,
            storage_tier=storage_tier,
            storage_gb=storage_gb,
            db_size=db_size,
            db_instances=db_instances,
        )
        results[provider] = {
            "monthly": result.total_monthly,
            "yearly": result.total_yearly,
        }

    # Find cheapest
    cheapest = min(results.items(), key=lambda x: x[1]["monthly"])

    savings = {
        provider: round(cost["monthly"] - cheapest[1]["monthly"], 2)
        for provider, cost in results.items()
    }

    return {
        "comparison": results,
        "cheapest": {"provider": cheapest[0], **cheapest[1]},
        "savings": savings,
    }


def print_cost_breakdown(result: CostResult):
    """Pretty print the cost breakdown."""
    print(f"\n{'='*60}")
    print(f"  {result.provider.upper()} Cost Breakdown")
    print(f"{'='*60}")

    for item in result.breakdown:
        print(f"\n  {item.service}: {item.name}")
        print(f"    Monthly Cost: ${item.monthly_cost:.2f}")
        for key, value in item.details.items():
            print(f"    {key}: {value}")

    print(f"\n{'-'*60}")
    print(f"  TOTAL MONTHLY: ${result.total_monthly:.2f}")
    print(f"  TOTAL YEARLY:  ${result.total_yearly:.2f}")
    print(f"{'='*60}\n")


def main():
    """Run example cost calculations."""
    print("\n" + "="*60)
    print("  CLOUD COST CALCULATOR - Python Implementation")
    print("="*60)

    # Example configuration
    config = {
        "compute_size": "medium",
        "compute_instances": 2,
        "storage_tier": "standard",
        "storage_gb": 500,
        "db_size": "medium",
        "db_instances": 1,
    }

    print("\nConfiguration:")
    for key, value in config.items():
        print(f"  {key}: {value}")

    # Calculate costs for each provider
    for provider in ["aws", "gcp", "azure"]:
        result = calculate_costs(provider=provider, **config)
        print_cost_breakdown(result)

    # Compare all providers
    comparison = compare_providers(**config)

    print("\n" + "="*60)
    print("  PROVIDER COMPARISON")
    print("="*60)

    for provider, costs in comparison["comparison"].items():
        savings = comparison["savings"][provider]
        best_label = " (BEST VALUE)" if provider == comparison["cheapest"]["provider"] else ""
        print(f"\n  {provider.upper()}{best_label}")
        print(f"    Monthly: ${costs['monthly']:.2f}")
        print(f"    Yearly:  ${costs['yearly']:.2f}")
        if savings > 0:
            print(f"    +${savings:.2f}/mo vs cheapest")

    print(f"\n{'-'*60}")
    print(f"  Cheapest Provider: {comparison['cheapest']['provider'].upper()}")
    print(f"  Best Monthly Rate: ${comparison['cheapest']['monthly']:.2f}")
    print("="*60 + "\n")


if __name__ == "__main__":
    main()
