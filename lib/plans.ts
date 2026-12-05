export const PLAN_BANDS = [
  {
    key: "solo",
    name: "Solo",
    maxSeats: 1,
    pricePerSeat: 500,
    features: [
      "Unlimited reports",
      "Your logo on reports",
      "Email support",
      "Self-serve set-up",
    ],
  },
  {
    key: "growth",
    name: "Growth",
    maxSeats: 5,
    pricePerSeat: 450,
    features: ["Dedicated WhatsApp support", "Guided onboarding & training"],
  },
  {
    key: "team",
    name: "Team",
    maxSeats: 10,
    pricePerSeat: 400,
    features: ["Dedicated account manager", "We set it up for you"],
  },
] as const;

export type PlanKey = (typeof PLAN_BANDS)[number]["key"] | "custom";

export type ResolvedPlan =
  | {
      plan: Exclude<PlanKey, "custom">;
      seatLimit: number;
      seatCount: number;
      isCustom: false;
      total: number;
      name: string;
    }
  | {
      plan: "custom";
      seatLimit: null;
      seatCount: number;
      isCustom: true;
      total: 0;
      name: "Custom";
    };

/** Resolve a requested seat count into plan + seat_limit for company provisioning. */
export function resolvePlan(seatCount: number): ResolvedPlan {
  const seats = Math.floor(Number(seatCount));
  if (!Number.isFinite(seats) || seats < 1) {
    throw new Error("Seat count must be at least 1");
  }
  if (seats > 10) {
    return {
      plan: "custom",
      seatLimit: null,
      seatCount: seats,
      isCustom: true,
      total: 0,
      name: "Custom",
    };
  }
  const band = PLAN_BANDS.find((b) => seats <= b.maxSeats)!;
  return {
    plan: band.key,
    seatLimit: band.maxSeats,
    seatCount: seats,
    isCustom: false,
    total: seats * band.pricePerSeat,
    name: band.name,
  };
}

/** Cumulative features for a seat count (higher bands include lower-band items). */
export function planFeaturesForSeats(seatCount: number): string[] {
  try {
    const resolved = resolvePlan(seatCount);
    if (resolved.isCustom) {
      return PLAN_BANDS.flatMap((band) => [...band.features]);
    }
    const bandIdx = PLAN_BANDS.findIndex((b) => b.key === resolved.plan);
    return PLAN_BANDS.slice(0, bandIdx + 1).flatMap((band) => [...band.features]);
  } catch {
    return [...PLAN_BANDS[0].features];
  }
}
