import { BadgeCheck, BarChart3, FolderOpen, LifeBuoy, Users, WalletCards, AppWindow, FileText, Building2, ShieldCheck } from "lucide-react";
import type { CSSProperties } from "react";

const icons = { BadgeCheck, BarChart3, FolderOpen, LifeBuoy, Users, WalletCards, AppWindow, FileText, Building2, ShieldCheck } as const;
export const iconOptions = Object.keys(icons);

export function AppIcon({ name, className, style }: { name?: string | null; className?: string; style?: CSSProperties }) {
  const Icon = name && name in icons ? icons[name as keyof typeof icons] : AppWindow;
  return <Icon className={className ?? "h-6 w-6"} style={style} />;
}
