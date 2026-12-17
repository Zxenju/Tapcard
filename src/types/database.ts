export type ScanSource = "qr" | "nfc" | "direct";

export interface Profile {
  id: string;
  slug: string;
  business_name: string;
  bio: string | null;
  avatar_url: string | null;
  phone: string | null;
  email: string | null;
  theme_color: string;
  bg_color: string;
  created_at: string;
}

export interface LinkItem {
  id: string;
  profile_id: string;
  title: string;
  url: string;
  sort_order: number;
  clicks: number;
}

export interface Scan {
  id: string;
  profile_id: string;
  source: ScanSource;
  created_at: string;
}

export interface ProfileWithLinks extends Profile {
  links: LinkItem[];
}
