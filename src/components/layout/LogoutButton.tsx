import { LogOut } from "lucide-react";
import { logout } from "@/lib/actions/auth";

/** Odhlášení přes Server Action – funguje i bez JavaScriptu. */
export function LogoutButton({ className }: { className?: string }) {
  return (
    <form action={logout}>
      <button type="submit" className={className}>
        <LogOut aria-hidden /> Odhlásit
      </button>
    </form>
  );
}
