import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "../../../lib/supabaseServer";

function median(values) {
  if (values.length === 0) return null;

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 1) {
    return sorted[middle];
  }

  return Math.round(((sorted[middle - 1] + sorted[middle]) / 2) * 100) / 100;
}

export async function POST(request) {
  try {
    const { platform, distance_km } = await request.json();
    const distance = Number(distance_km);

    if (!platform || !Number.isFinite(distance)) {
      return NextResponse.json({ error: "Missing platform or valid distance_km" }, { status: 400 });
    }

    const supabase = createSupabaseServerClient(request);
    const { data, error } = await supabase
      .from("community_fares")
      .select("fare")
      .eq("platform", platform)
      .gte("distance_km", distance - 1)
      .lte("distance_km", distance + 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const fares = (data || []).map((row) => Number(row.fare)).filter(Number.isFinite);

    return NextResponse.json({
      median_fare: median(fares),
      sample_size: fares.length,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
