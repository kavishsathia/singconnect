"use client";

import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/lib/auth-context";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Save,
  LogOut,
  X,
  Plus,
  Eye,
  EyeOff,
  User,
  Shield,
} from "lucide-react";

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const supabase = createClient();

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState("");
  const [location, setLocation] = useState("");
  const [discoverable, setDiscoverable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (user && !loaded) {
      setDisplayName(user.display_name || "");
      setBio(user.bio || "");
      setInterests(user.interests || []);
      setLocation(user.location || "");
      setLoaded(true);
    }
  }, [user, loaded]);

  const addInterest = () => {
    const trimmed = newInterest.trim().toLowerCase();
    if (trimmed && !interests.includes(trimmed)) {
      setInterests([...interests, trimmed]);
      setNewInterest("");
    }
  };

  const removeInterest = (interest: string) => {
    setInterests(interests.filter((i) => i !== interest));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          display_name: displayName,
          bio,
          interests,
          location,
          discoverable,
        }),
      });

      if (res.ok) {
        await refreshUser();
        toast("Profile saved", "success");
      } else {
        const data = await res.json();
        toast(data.error || "Failed to save", "error");
      }
    } catch {
      toast("Something went wrong", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage your profile and preferences
        </p>
      </div>

      {/* Profile section */}
      <Card className="p-6 mb-4">
        <div className="flex items-center gap-2 mb-6">
          <User size={16} strokeWidth={1.5} className="text-accent" />
          <h3 className="text-base">Profile</h3>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <Avatar
            src={user?.avatar_url}
            name={displayName || "User"}
            id={user?.id || ""}
            size="xl"
          />
          <div>
            <p className="text-sm font-medium">{user?.email}</p>
            <p className="text-xs text-muted-foreground">@{user?.username}</p>
          </div>
        </div>

        <div className="space-y-4">
          <Input
            id="displayName"
            label="Display name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />

          <Textarea
            id="bio"
            label="Bio"
            placeholder="Tell the community about yourself..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="min-h-[80px]"
          />

          <Input
            id="location"
            label="Location"
            placeholder="Your neighborhood or city"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          {/* Interests */}
          <div>
            <label className="block text-sm font-medium mb-2">Interests</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {interests.map((interest) => (
                <Badge key={interest} variant="accent" className="gap-1 pr-1">
                  {interest}
                  <button
                    onClick={() => removeInterest(interest)}
                    className="p-0.5 hover:bg-accent/20 rounded-full transition-colors cursor-pointer"
                  >
                    <X size={10} strokeWidth={2} />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add an interest..."
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addInterest())}
                className={cn(
                  "flex-1 h-9 px-3 bg-card text-sm",
                  "border border-border/60 rounded-[var(--radius-md)]",
                  "placeholder:text-muted-foreground/60",
                  "focus:outline-none focus:border-accent/50 transition-all"
                )}
              />
              <Button variant="secondary" size="sm" onClick={addInterest}>
                <Plus size={14} strokeWidth={1.5} />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Privacy */}
      <Card className="p-6 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <Shield size={16} strokeWidth={1.5} className="text-accent" />
          <h3 className="text-base">Privacy</h3>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Discoverable by AI agent</p>
            <p className="text-xs text-muted-foreground">
              Allow the Mesh agent to suggest you to other members
            </p>
          </div>
          <button
            onClick={() => setDiscoverable(!discoverable)}
            className={cn(
              "w-11 h-6 rounded-full transition-all relative cursor-pointer",
              discoverable ? "bg-accent" : "bg-muted"
            )}
          >
            <div
              className={cn(
                "w-4.5 h-4.5 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm",
                discoverable ? "translate-x-5.5" : "translate-x-0.5"
              )}
              style={{ width: "20px", height: "20px" }}
            />
          </button>
        </div>
      </Card>

      {/* Save + Logout */}
      <div className="flex items-center justify-between">
        <Button variant="destructive" onClick={handleLogout}>
          <LogOut size={14} strokeWidth={1.5} className="mr-1.5" />
          Sign out
        </Button>
        <Button onClick={handleSave} disabled={saving}>
          <Save size={14} strokeWidth={1.5} className="mr-1.5" />
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </div>
  );
}
