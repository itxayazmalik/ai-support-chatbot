import { motion } from "motion/react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  ApiError,
  createKnowledge,
  deleteKnowledge,
  listKnowledge,
  updateKnowledge,
} from "../../lib/api";
import type { KnowledgeItem } from "../../lib/types";
import { Badge, Button, Field, Input, Modal, Skeleton, Textarea } from "../ui/primitives";

const CATEGORIES = ["General", "Orders", "Shipping", "Returns", "Support", "Payments"];

export function KnowledgePanel() {
  const [items, setItems] = useState<KnowledgeItem[] | null>(null);
  const [editing, setEditing] = useState<KnowledgeItem | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = async () => {
    setItems(null);
    try {
      setItems(await listKnowledge());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load knowledge base.");
      setItems([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    await deleteKnowledge(id);
    setConfirmDelete(null);
    load();
  };

  const categories = [...new Set((items ?? []).map((i) => i.category))].sort();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Knowledge base</h2>
          <p className="text-sm text-mist">
            These Q&amp;As teach Nova how to answer your customers.
          </p>
        </div>
        <Button onClick={() => setEditing("new")}>
          <Plus size={16} /> Add question
        </Button>
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-2.5 text-sm text-red-300">
          {error}
        </p>
      )}

      {!items ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : items.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-snow">No knowledge entries yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-mist">
            Add your first question-answer pair — Nova will use it to reply to customers.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.3) }}
              className="glass group rounded-2xl p-4 transition-colors duration-200 hover:border-viola/30"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <Badge className="border-viola/30 text-viola">{item.category}</Badge>
                    <span className="text-[11px] text-faint">
                      updated {new Date(item.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="font-semibold leading-snug text-snow">{item.question}</p>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-mist">
                    {item.answer}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1 opacity-60 transition-opacity duration-200 group-hover:opacity-100">
                  <button
                    onClick={() => setEditing(item)}
                    className="rounded-lg p-2 text-mist transition-colors hover:bg-white/[0.07] hover:text-snow"
                    aria-label="Edit"
                  >
                    <Pencil size={15} />
                  </button>
                  {confirmDelete === item.id ? (
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg bg-red-500/20 p-2 text-red-300 transition-colors hover:bg-red-500/30"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      onClick={() => setConfirmDelete(item.id)}
                      onBlur={() => setConfirmDelete(null)}
                      className="rounded-lg p-2 text-mist transition-colors hover:bg-red-500/15 hover:text-red-300"
                      aria-label="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {editing && (
        <EditorModal
          item={editing === "new" ? null : editing}
          categories={categories.length ? categories : CATEGORIES}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function EditorModal({
  item,
  categories,
  onClose,
  onSaved,
}: {
  item: KnowledgeItem | null;
  categories: string[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [question, setQuestion] = useState(item?.question ?? "");
  const [answer, setAnswer] = useState(item?.answer ?? "");
  const [category, setCategory] = useState(item?.category ?? categories[0] ?? "General");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    if (!question.trim() || !answer.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      if (item) await updateKnowledge(item.id, { question, answer, category });
      else await createKnowledge({ question, answer, category });
      onSaved();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Save failed.");
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose}>
      <h3 className="mb-5 font-display text-lg font-bold">
        {item ? "Edit question" : "Add a question"}
      </h3>
      <div className="space-y-4">
        <Field label="Question">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. How can I track my order?"
          />
        </Field>
        <Field label="Answer">
          <Textarea
            rows={5}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="The answer Nova should give…"
          />
        </Field>
        <Field label="Category">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full appearance-none rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-snow outline-none transition-all focus:border-viola/60"
          >
            {[...new Set([...categories, ...CATEGORIES])].map((c) => (
              <option key={c} value={c} className="bg-panel text-snow">
                {c}
              </option>
            ))}
          </select>
        </Field>
        {error && (
          <p className="rounded-xl border border-red-400/20 bg-red-400/10 px-3.5 py-2.5 text-xs text-red-300">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={!question.trim() || !answer.trim() || saving}>
            {saving && <Loader2 size={15} className="animate-spin" />}
            {item ? "Save changes" : "Add question"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}