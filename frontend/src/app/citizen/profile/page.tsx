import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import ProfileForm from "./profile-form";

export default async function CitizenProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, mobile, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    throw new Error("Unable to load your profile.");
  }

  if (profile.role !== "citizen") {
    redirect("/login");
  }

  return (
    <ProfileForm
      userId={user.id}
      fullName={profile.full_name}
      mobile={profile.mobile || ""}
      email={user.email || ""}
    />
  );
}