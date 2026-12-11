import LocationDetector from "@/components/LocationDetector";
import { logout } from "@/app/auth/actions";
import { createClient } from "@/utils/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile = {
    baselineSkinTone: null as string | null,
    currentTanBaseline: null as string | null,
  };

  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("baseline_skin_tone, current_tan_baseline")
      .eq("id", user.id)
      .single();

    if (data) {
      profile = {
        baselineSkinTone: data.baseline_skin_tone,
        currentTanBaseline: data.current_tan_baseline,
      };
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans relative">
      <form action={logout} className="absolute top-4 right-4 z-50">
        <button className="text-xs bg-white/20 hover:bg-white/40 text-slate-800 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm font-medium transition-colors border border-white/40">
          Log Out
        </button>
      </form>
      <LocationDetector profile={profile} />
    </main>
  );
}
