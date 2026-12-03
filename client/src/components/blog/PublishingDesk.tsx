"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { apiClient, formatApiError } from "@/lib/api/client";
import { API_BASE_URL } from "@/lib/api/routes";
import { useAuth } from "@/lib/auth/auth-context";
import ArticleBody from "./ArticleBody";

type Fields = { title: string; description: string; body: string };
interface Submission extends Fields {
  _id: string;
  author: string;
  status: "draft" | "submitted" | "returned" | "published";
  slug?: string;
  feedback?: string;
}
const empty: Fields = { title: "", description: "", body: "" };
const base = API_BASE_URL + "/api/blog";
const button =
  "rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-primary font-semibold disabled:opacity-50";
const input =
  "mt-1 block w-full rounded-lg bg-surface-container border border-outline-variant px-3 py-2";
const heading = "text-2xl font-headline-sm font-semibold";
const statuses = {
  draft: "Draft",
  submitted: "Awaiting review",
  returned: "Revision requested",
  published: "Published",
};

export default function PublishingDesk() {
  const { user } = useAuth();
  const admin = user?.role === "SUPER_ADMIN" || user?.isSuperAdmin;
  const [mine, setMine] = useState<Submission[]>([]);
  const [queue, setQueue] = useState<Submission[]>([]);
  const [selected, setSelected] = useState<Submission | null>(null);
  const [fields, setFields] = useState<Fields>(empty);
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    Promise.all([
      apiClient<Submission[]>(base + "/mine"),
      admin ? apiClient<Submission[]>(base + "/review") : null,
    ])
      .then(([own, pending]) => {
        if (active) {
          setMine(own.data);
          setQueue(pending?.data ?? []);
        }
      })
      .catch((err) => {
        if (active) setError(formatApiError(err));
      });
    return () => {
      active = false;
    };
  }, [user?.userId, admin]);

  function select(post: Submission | null) {
    setSelected(post);
    setFields(
      post
        ? { title: post.title, description: post.description, body: post.body }
        : empty,
    );
    setPreview(false);
  }
  async function perform(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setBusy(false);
    }
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submit =
      ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement)
        ?.value === "submit";
    void perform(async () => {
      const path = selected
        ? "/mine/" + selected._id + (submit ? "/submit" : "")
        : "/mine";
      const res = await apiClient<Submission>(base + path, {
        method: selected && !submit ? "PATCH" : "POST",
        body: JSON.stringify(fields),
      });
      setMine((prev) => [
        res.data,
        ...prev.filter((p) => p._id !== res.data._id),
      ]);
      if (submit && admin) setQueue((prev) => [...prev, res.data]);
      select(res.data);
      setMessage(res.message);
    });
  }
  function review(post: Submission, publish: boolean) {
    void perform(async () => {
      const res = await apiClient<Submission>(
        base + "/review/" + post._id + (publish ? "/publish" : "/return"),
        {
          method: "POST",
          body: publish
            ? undefined
            : JSON.stringify({ feedback: feedback[post._id] }),
        },
      );
      setQueue((prev) => prev.filter((p) => p._id !== post._id));
      setMine((prev) => prev.map((p) => (p._id === post._id ? res.data : p)));
      if (selected?._id === post._id) select(res.data);
      setMessage(res.message);
    });
  }
  const editable = !selected || ["draft", "returned"].includes(selected.status);
  return (
    <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-outline-variant bg-surface-container-low p-5 shadow-xl sm:p-9">
      <h1 className="text-4xl font-headline-sm font-bold">Write for us</h1>
      <p>
        Share a practical guide for quiz creators or learners. Save a draft,
        preview the article, then send it to the editorial team.
      </p>
      <div aria-live="polite">{message}</div>
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      <section className="space-y-3">
        <h2 className={heading}>Your submissions</h2>
        {mine.map((p) => (
          <div key={p._id}>
            <button
              type="button"
              disabled={busy}
              className="text-primary underline text-left"
              onClick={() => select(p)}
            >
              {p.title}
            </button>{" "}
            · {statuses[p.status]}
          </div>
        ))}
        <button
          type="button"
          disabled={busy}
          className={button}
          onClick={() => select(null)}
        >
          New draft
        </button>
      </section>
      {selected?.feedback && (
        <p className="border-l-2 border-tertiary pl-4">
          Editor feedback: {selected.feedback}
        </p>
      )}
      {editable ? (
        <form onSubmit={save} className="space-y-4">
          <h2 className={heading}>{selected ? "Edit draft" : "New article"}</h2>
          <fieldset disabled={busy} className="space-y-4">
            <label className="block">
              Title
              <input
                required
                maxLength={120}
                className={input}
                value={fields.title}
                onChange={(e) =>
                  setFields({ ...fields, title: e.target.value })
                }
              />
            </label>
            <label className="block">
              Description
              <textarea
                required
                maxLength={240}
                className={input}
                value={fields.description}
                onChange={(e) =>
                  setFields({ ...fields, description: e.target.value })
                }
              />
            </label>
            <label className="block">
              Article
              <textarea
                required
                maxLength={50000}
                rows={14}
                aria-describedby="format-help"
                className={input}
                value={fields.body}
                onChange={(e) => setFields({ ...fields, body: e.target.value })}
              />
            </label>
            <p id="format-help" className="text-sm text-on-surface-variant">
              Separate paragraphs with a blank line. Start a heading with ## and
              a space. Write links as [label](https://example.com). Add{" "}
              {"{sponsored}"} immediately after a paid link.
            </p>
            <div className="flex flex-wrap gap-3">
              <button className={button}>Save draft</button>
              <button
                type="button"
                aria-expanded={preview}
                className={button}
                onClick={() => setPreview(!preview)}
              >
                {preview ? "Hide preview" : "Preview"}
              </button>
              {selected && (
                <button className={button} value="submit">
                  Submit for review
                </button>
              )}
            </div>
          </fieldset>
        </form>
      ) : (
        <p>
          {statuses[selected!.status]}
          {selected?.slug && (
            <>
              {" "}
              ·{" "}
              <Link
                className="text-primary underline"
                href={"/blog/" + selected.slug}
              >
                Read published article
              </Link>
            </>
          )}
        </p>
      )}
      {(preview || !editable) && (
        <section className="space-y-4">
          <h2 className={heading}>{fields.title || "Untitled draft"}</h2>
          <p>{fields.description}</p>
          <ArticleBody body={fields.body} />
        </section>
      )}
      {admin && (
        <section className="space-y-4">
          <h2 className={heading}>Editorial review</h2>
          {!queue.length && <p>No submissions awaiting review.</p>}
          {queue.map((p) => (
            <details
              key={p._id}
              className="rounded-xl bg-surface-container p-5 space-y-4"
            >
              <summary className="cursor-pointer">
                {p.title} · {p.author}
              </summary>
              <p>{p.description}</p>
              <ArticleBody body={p.body} />
              <label className="block">
                Revision feedback
                <textarea
                  value={feedback[p._id] ?? ""}
                  maxLength={2000}
                  className={input}
                  onChange={(e) =>
                    setFeedback({ ...feedback, [p._id]: e.target.value })
                  }
                />
              </label>
              <div className="flex flex-wrap gap-3">
                <button
                  disabled={busy}
                  className={button}
                  onClick={() => review(p, true)}
                >
                  Approve and publish
                </button>
                <button
                  disabled={busy || !feedback[p._id]?.trim()}
                  className={button}
                  onClick={() => review(p, false)}
                >
                  Return with feedback
                </button>
              </div>
            </details>
          ))}
        </section>
      )}
    </div>
  );
}
