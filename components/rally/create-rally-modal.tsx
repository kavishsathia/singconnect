"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { Sparkles, Loader2 } from "lucide-react";
import type { Rally, RallySuggestion } from "@/lib/types";

interface CreateRallyModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (rally: Rally) => void;
}

const categories = ["social", "outdoor", "sports", "creative", "arts", "food", "tech", "wellness"];

export function CreateRallyModal({ open, onClose, onCreated }: CreateRallyModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("social");
  const [location, setLocation] = useState("");
  const [proposedDate, setProposedDate] = useState("");
  const [minParticipants, setMinParticipants] = useState("5");
  const [maxParticipants, setMaxParticipants] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState<RallySuggestion[]>([]);
  const { toast } = useToast();

  const handleSuggest = async () => {
    setSuggesting(true);
    try {
      const res = await fetch("/api/agent/suggest-rally", { method: "POST" });
      const data = await res.json();
      setSuggestions(data.suggestions || []);
    } catch {
      toast("Failed to get suggestions", "error");
    } finally {
      setSuggesting(false);
    }
  };

  const useSuggestion = (s: RallySuggestion) => {
    setTitle(s.title);
    setDescription(s.description);
    setCategory(s.category);
    setSuggestions([]);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      toast("Title and description are required", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/rallies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          location: location.trim(),
          proposed_date: proposedDate || null,
          min_participants: parseInt(minParticipants) || 2,
          max_participants: maxParticipants ? parseInt(maxParticipants) : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast(data.error || "Failed to create rally", "error");
        return;
      }

      const { rally } = await res.json();
      onCreated(rally);
      resetForm();
      onClose();
      toast("Rally created!", "success");
    } catch {
      toast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("social");
    setLocation("");
    setProposedDate("");
    setMinParticipants("5");
    setMaxParticipants("");
    setSuggestions([]);
  };

  return (
    <Modal open={open} onClose={onClose} title="Create a rally" className="max-w-xl">
      <div className="space-y-4">
        {/* AI Suggestions */}
        {suggestions.length === 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSuggest}
            disabled={suggesting}
            className="w-full"
          >
            {suggesting ? (
              <>
                <Loader2 size={14} className="mr-1.5 animate-spin" />
                Thinking of ideas...
              </>
            ) : (
              <>
                <Sparkles size={14} strokeWidth={1.5} className="mr-1.5" />
                Suggest a rally idea
              </>
            )}
          </Button>
        )}

        {suggestions.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-accent flex items-center gap-1.5">
              <Sparkles size={12} strokeWidth={1.5} />
              AI Suggestions
            </p>
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => useSuggestion(s)}
                className="w-full text-left p-3 bg-accent-soft/30 rounded-[var(--radius-md)] hover:bg-accent-soft/50 transition-colors cursor-pointer"
              >
                <p className="text-sm font-medium">{s.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.reasoning}</p>
              </button>
            ))}
          </div>
        )}

        <Input
          id="title"
          label="Title"
          placeholder="Weekend hiking trip"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <Textarea
          id="description"
          label="Description"
          placeholder="Tell people what this rally is about..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div>
          <label className="block text-sm font-medium mb-1.5">Category</label>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs rounded-full transition-all cursor-pointer capitalize ${
                  category === cat
                    ? "bg-accent text-accent-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            id="location"
            label="Location"
            placeholder="Central Park"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <Input
            id="date"
            label="Proposed date"
            type="datetime-local"
            value={proposedDate}
            onChange={(e) => setProposedDate(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            id="min"
            label="Min participants"
            type="number"
            min="2"
            value={minParticipants}
            onChange={(e) => setMinParticipants(e.target.value)}
          />
          <Input
            id="max"
            label="Max participants"
            type="number"
            placeholder="No limit"
            value={maxParticipants}
            onChange={(e) => setMaxParticipants(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Creating..." : "Create rally"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
