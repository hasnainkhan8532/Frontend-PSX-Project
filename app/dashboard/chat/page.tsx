"use client";
import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Msg { role: "user" | "assistant"; text: string }

export default function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Hi! I’m your PSX assistant. Ask about income targets, share counts, or sector moves." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages]);

  async function send() {
    const prompt = input.trim();
    if (!prompt) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: prompt }]);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ prompt }) });
      const data = await res.json();
      if (data?.text) setMessages((m) => [...m, { role: "assistant", text: data.text }]);
      else setMessages((m) => [...m, { role: "assistant", text: data?.error ?? "No response" }]);
    } catch (e: any) {
      setMessages((m) => [...m, { role: "assistant", text: e?.message ?? "Request failed" }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Chatbot</h1>
          <p className="text-sm text-muted-foreground">Ask about PSX stocks, portfolio actions, and market moves.</p>
        </div>
        <Badge variant="secondary">Gemini</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Conversation</CardTitle>
          <CardDescription>Short, actionable answers with reasoning.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[420px] overflow-y-auto rounded-md border p-3">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
                <div className={m.role === "user" ? "ml-auto inline-block rounded-lg bg-primary/15 px-3 py-2" : "inline-block rounded-lg bg-accent/15 px-3 py-2"}>
                  <div className="whitespace-pre-wrap text-sm">{m.text}</div>
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="mt-3 flex gap-2">
            <Input
              placeholder="e.g., What should I buy for Rs. 10,000 monthly income?"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <Button onClick={send} disabled={loading}>{loading ? "Sending..." : "Send"}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


