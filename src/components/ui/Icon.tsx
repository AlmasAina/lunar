import {
  Factory, Palette, ShieldCheck, Truck, BadgeCheck, Layers, Clock, Handshake, Cog, Package, Leaf, Wrench, Zap, Globe, Award, HardHat, Ruler, Boxes,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  factory: Factory, palette: Palette, shield: ShieldCheck, truck: Truck, badge: BadgeCheck, layers: Layers, clock: Clock,
  handshake: Handshake, cog: Cog, package: Package, leaf: Leaf, wrench: Wrench, zap: Zap, globe: Globe, award: Award,
  helmet: HardHat, ruler: Ruler, boxes: Boxes,
};
export const ICON_NAMES = Object.keys(MAP);

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = MAP[name] || Cog;
  return <C className={className} aria-hidden="true" />;
}
