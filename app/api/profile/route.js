import { NextResponse } from "next/server";
import { createSupabaseServerClient, getCurrentUser } from "../../../lib/supabaseServer";

export async function GET(request) {
  try {
    const supabase = createSupabaseServerClient(request);
    const { user, error: userError } = await getCurrentUser(supabase, request);

    if (userError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();

    if (error && error.code !== "PGRST116") {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      profile: data || {
        id: user.id,
        full_name: "",
        preferred_language: "en",
        trusted_contact_name: "",
        trusted_contact_phone: "",
        savings_goal: "",
        goal_deadline: "",
      },
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const supabase = createSupabaseServerClient(request);
    const { user, error: userError } = await getCurrentUser(supabase, request);

    if (userError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const row = {
      id: user.id,
      full_name: body.full_name || null,
      preferred_language: body.preferred_language || "en",
      trusted_contact_name: body.trusted_contact_name || null,
      trusted_contact_phone: body.trusted_contact_phone || null,
      savings_goal: body.savings_goal ? Number(body.savings_goal) : null,
      goal_deadline: body.goal_deadline || null,
    };

    const { data, error } = await supabase.from("profiles").upsert(row).select("*").single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ profile: data });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
