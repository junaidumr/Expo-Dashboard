import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY 
    );

   
    const { data, error } = await supabase.auth.admin.listUsers();
    if (error) {
      console.error("Admin user fetch error:", error);
      return Response.json({ error: error.message }, { status: 500 });
    }

    
    const users = data.users.map((u) => ({
      uid: u.id,
      displayName: u.user_metadata?.full_name || u.email || "Unknown",
      email: u.email,
      phone: u.phone,
      providers: u.app_metadata?.providers || [],
      providerType: u.app_metadata?.provider || "email",
      createdAt: u.created_at,
      lastLogin: u.last_sign_in_at,
    }));

    return Response.json({ users });
  } catch (e) {
    console.error("Server error:", e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}
