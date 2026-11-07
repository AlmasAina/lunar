import Link from "next/link";
import { Mail, Phone, MapPin, Clock, ArrowUpRight } from "lucide-react";
import { Linkedin, Facebook, Instagram, Youtube, Twitter } from "@/components/ui/SocialIcons";
import { Logo } from "@/components/ui/Logo";

type Props = {
  about: string;
  contact: { companyName: string; email: string; salesEmail: string; phone: string; address: string; businessHours: string };
  social: { linkedin: string; facebook: string; instagram: string; x: string; youtube: string };
  categories: { name: string; slug: string }[];
};

export function Footer({ about, contact, social, categories }: Props) {
  const socials = [
    { href: social.linkedin, icon: Linkedin, label: "LinkedIn" },
    { href: social.facebook, icon: Facebook, label: "Facebook" },
    { href: social.instagram, icon: Instagram, label: "Instagram" },
    { href: social.x, icon: Twitter, label: "X (Twitter)" },
    { href: social.youtube, icon: Youtube, label: "YouTube" },
  ].filter((s) => s.href);
  return (
    <footer className="relative bg-ink-950 text-ink-300">
      <div className="hazard h-1.5 w-full" />
      <div className="grid-bg absolute inset-0 opacity-40" />
      <div className="container relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo dark />
          <p className="mt-5 text-sm leading-relaxed">{about}</p>
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 transition hover:border-brand-500 hover:bg-brand-500 hover:text-white">
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[["/about", "About Us"], ["/products", "Products"], ["/blogs", "Blogs"], ["/contact", "Contact"], ["/request-quote", "Request a Quote"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="hover:text-brand-400">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white">Products</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.slug}><Link href={`/products/category/${c.slug}`} className="hover:text-brand-400">{c.name}</Link></li>
            ))}
            <li><Link href="/products" className="inline-flex items-center gap-1 text-brand-400 hover:text-brand-300">All products <ArrowUpRight className="h-3.5 w-3.5" /></Link></li>
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-widest text-white">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {contact.address && <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /><span className="whitespace-pre-line">{contact.address}</span></li>}
            {contact.phone && <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /><a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="hover:text-brand-400">{contact.phone}</a></li>}
            {contact.email && <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /><a href={`mailto:${contact.email}`} className="hover:text-brand-400">{contact.email}</a></li>}
            {contact.businessHours && <li className="flex gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />{contact.businessHours}</li>}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-3 py-6 text-xs md:flex-row">
          <p>© {new Date().getFullYear()} {contact.companyName}. All rights reserved.</p>
          <p>janlunarindustries.com · B2B manufacturing · Quotation-based pricing</p>
        </div>
      </div>
    </footer>
  );
}
