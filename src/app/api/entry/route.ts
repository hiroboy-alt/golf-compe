import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      school,
      graduation_number,
      name,
      birth_date,
      phone,
      email,
      companion_count,
      caddy_preference,
      prize_donation,
      prize_item,
      companions,
    } = body;

    if (!school || !name?.trim() || !phone?.trim() || !email?.trim() || !caddy_preference) {
      return NextResponse.json({ error: "必須項目が入力されていません。" }, { status: 400 });
    }

    const { error } = await supabase.from("entries").insert({
      school,
      graduation_number: graduation_number || null,
      name: name.trim(),
      birth_date: birth_date || null,
      phone: phone.trim(),
      email: email.trim(),
      companion_count: parseInt(companion_count || "0", 10),
      caddy_preference,
      prize_donation,
      prize_item: prize_donation === "有" ? prize_item : null,
      companions: companions && companions.length > 0 ? JSON.stringify(companions) : null,
    });

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json({ error: "データの保存に失敗しました。" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "不正なリクエストです。" }, { status: 400 });
  }
}
