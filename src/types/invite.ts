export type InviteStatus = "pending" | "accepted" | "reschedule";

export type InviteTheme = "blush" | "midnight" | "matcha" | "polaroid";

export interface Invite {
  id: string;
  user_id?: string | null;
  from_name: string;
  to_name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  food: string;
  location: string;
  maps_url: string;
  activity: string;
  dress_code: string;
  note: string;
  theme: InviteTheme;
  status: InviteStatus;
  reply_note: string;
  proposed_date: string | null;
  proposed_time: string;
  accepted_at: string | null;
  created_at: string;
  updated_at?: string;
}

export interface InviteInput {
  fromName: string;
  toName: string;
  date: string;
  time: string;
  food: string;
  location: string;
  mapsUrl: string;
  activity: string;
  dressCode: string;
  note: string;
  theme: InviteTheme;
}

export interface GuestClaimItem {
  id: string;
  token: string;
  toName?: string;
  createdAt: string;
}
