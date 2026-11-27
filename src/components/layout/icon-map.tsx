import { createElement, type ComponentProps } from "react";
import {
  Activity,
  Aperture,
  AudioLines,
  Award,
  Bell,
  Camera,
  Contact,
  Eye,
  Fingerprint,
  Flashlight,
  FolderOpen,
  GraduationCap,
  Images,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  MailWarning,
  MapPin,
  MessageCircle,
  Mic,
  Network,
  PhoneCall,
  ScanFace,
  ScanSearch,
  Settings,
  Shield,
  ShieldCheck,
  ShieldEllipsis,
  Sparkles,
  Swords,
  Users,
  UtensilsCrossed,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

export const iconMap: Record<string, LucideIcon> = {
  Activity,
  Aperture,
  AudioLines,
  Award,
  Bell,
  Camera,
  Contact,
  Eye,
  Fingerprint,
  Flashlight,
  FolderOpen,
  GraduationCap,
  Images,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  MailWarning,
  MapPin,
  MessageCircle,
  Mic,
  Network,
  PhoneCall,
  ScanFace,
  ScanSearch,
  Settings,
  Shield,
  ShieldCheck,
  ShieldEllipsis,
  Sparkles,
  Swords,
  Users,
  UtensilsCrossed,
  WalletCards,
};

export function getIcon(name: string): LucideIcon {
  return iconMap[name] ?? Shield;
}

export function DynamicIcon({
  name,
  ...props
}: { name: string } & ComponentProps<LucideIcon>) {
  return createElement(iconMap[name] ?? Shield, props);
}
