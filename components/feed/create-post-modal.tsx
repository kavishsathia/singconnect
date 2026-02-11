"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { Plus, X, BarChart3, MessageSquare } from "lucide-react";
import type { Post } from "@/lib/types";

interface CreatePostModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (post: Post) => void;
}

export function CreatePostModal({ open, onClose, onCreated }: CreatePostModalProps) {
  const [content, setContent] = useState("");
  const [type, setType] = useState<"post" | "census">("post");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const addOption = () => {
    if (options.length < 6) setOptions([...options, ""]);
  };

  const removeOption = (index: number) => {
    if (options.length > 2) setOptions(options.filter((_, i) => i !== index));
  };

  const updateOption = (index: number, value: string) => {
    setOptions(options.map((o, i) => (i === index ? value : o)));
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;
    if (type === "census") {
      const validOptions = options.filter((o) => o.trim());
      if (validOptions.length < 2) {
        toast("Census needs at least 2 options", "error");
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          type,
          census_options: type === "census" ? options.filter((o) => o.trim()) : undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast(data.error || "Failed to create post", "error");
        return;
      }

      const { post } = await res.json();
      onCreated(post);
      setContent("");
      setType("post");
      setOptions(["", ""]);
      onClose();
      toast("Posted!", "success");
    } catch {
      toast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Create a post">
      <div className="space-y-4">
        {/* Type toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setType("post")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-[var(--radius-md)] text-sm transition-all cursor-pointer",
              type === "post"
                ? "bg-accent text-accent-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            )}
          >
            <MessageSquare size={14} strokeWidth={1.5} />
            Post
          </button>
          <button
            onClick={() => setType("census")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-[var(--radius-md)] text-sm transition-all cursor-pointer",
              type === "census"
                ? "bg-accent text-accent-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            )}
          >
            <BarChart3 size={14} strokeWidth={1.5} />
            Census
          </button>
        </div>

        <Textarea
          placeholder={
            type === "post"
              ? "Share something with the community..."
              : "Ask the community a question..."
          }
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="min-h-[120px]"
        />

        {type === "census" && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Options</label>
            {options.map((option, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder={`Option ${i + 1}`}
                  value={option}
                  onChange={(e) => updateOption(i, e.target.value)}
                />
                {options.length > 2 && (
                  <button
                    onClick={() => removeOption(i)}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                  >
                    <X size={16} strokeWidth={1.5} />
                  </button>
                )}
              </div>
            ))}
            {options.length < 6 && (
              <button
                onClick={addOption}
                className="flex items-center gap-1.5 text-sm text-accent hover:underline cursor-pointer"
              >
                <Plus size={14} strokeWidth={1.5} />
                Add option
              </button>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading || !content.trim()}>
            {loading ? "Posting..." : "Post"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
