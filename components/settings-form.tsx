"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { loadLocal, saveLocal } from "@/lib/storage";

type Settings = {
  theme: "light" | "dark";
};

type Profile = {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  address: string;
  language: "English" | "Urdu" | "Both";
  timezone: string;
  dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
  bio: string;
};

const DEFAULTS: Settings = { theme: "light" };
const DEFAULT_PROFILE: Profile = {
  fullName: "",
  email: "",
  phone: "",
  country: "",
  city: "",
  address: "",
  language: "English",
  timezone: "Asia/Karachi",
  dateFormat: "DD/MM/YYYY",
  bio: "",
};

export function SettingsForm() {
  const { show } = useToast();
  const [settings, setSettings] = useState<Settings>(() => loadLocal<Settings>("app.settings", DEFAULTS));
  const [profile, setProfile] = useState<Profile>(() => loadLocal<Profile>("app.profile", DEFAULT_PROFILE));

  useEffect(() => {
    if (settings.theme === "dark") document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [settings.theme]);

  function saveAll() {
    saveLocal("app.settings", settings);
    saveLocal("app.profile", profile);
    show("Settings saved");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Theme</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-medium">Theme</label>
            <select
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
              value={settings.theme}
              onChange={(e) => setSettings((s) => ({ ...s, theme: e.target.value as Settings["theme"] }))}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          <div className="sm:col-span-3 flex justify-end" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Manage your basic information</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Full name</label>
            <Input placeholder="Your full name" value={profile.fullName} onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>
            <Input type="email" placeholder="you@example.com" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Phone</label>
            <Input placeholder="03xx-xxxxxxx" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Language</label>
            <select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={profile.language} onChange={(e) => setProfile((p) => ({ ...p, language: e.target.value as Profile["language"] }))}>
              <option>English</option>
              <option>Urdu</option>
              <option>Both</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Country</label>
            <Input placeholder="Pakistan" value={profile.country} onChange={(e) => setProfile((p) => ({ ...p, country: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">City</label>
            <Input placeholder="Karachi" value={profile.city} onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <label className="text-sm font-medium">Address</label>
            <Input placeholder="Street, Area" value={profile.address} onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Timezone</label>
            <Input placeholder="Asia/Karachi" value={profile.timezone} onChange={(e) => setProfile((p) => ({ ...p, timezone: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Date format</label>
            <select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm" value={profile.dateFormat} onChange={(e) => setProfile((p) => ({ ...p, dateFormat: e.target.value as Profile["dateFormat"] }))}>
              <option>DD/MM/YYYY</option>
              <option>MM/DD/YYYY</option>
              <option>YYYY-MM-DD</option>
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <label className="text-sm font-medium">Bio</label>
            <textarea placeholder="Short bio" value={profile.bio} onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))} className="min-h-[96px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none" />
          </div>
          <div className="sm:col-span-2 flex justify-between">
            <Button variant="secondary" onClick={() => { setSettings(DEFAULTS); setProfile(DEFAULT_PROFILE); saveLocal("app.settings", DEFAULTS); saveLocal("app.profile", DEFAULT_PROFILE); show("Settings reset"); }}>Reset</Button>
            <Button onClick={saveAll}>Save</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


