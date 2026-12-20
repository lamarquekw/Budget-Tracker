import { logOut } from "@/app/auth-actions";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/supabase";

export async function AccountMenu() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="flex w-full min-w-0 items-center justify-between gap-3 text-sm sm:w-auto">
      <span className="truncate text-zinc-600 dark:text-zinc-400">{user.email}</span>
      <form action={logOut}>
        <Button type="submit" variant="secondary" className="whitespace-nowrap">
          Log out
        </Button>
      </form>
    </div>
  );
}
