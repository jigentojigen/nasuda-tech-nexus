import { useEffect, useRef, useState, useCallback } from "react";
import {
  Link,
  Navigate,
  useNavigate,
  useParams,
  useBlocker,
} from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useApp } from "../contexts/AppContext.jsx";
import { useArticle } from "../hooks/useArticle.js";
import { categories } from "../data/employees.js";
import { api } from "../lib/api.js";
import { displayDate, signature, validate } from "../lib/model.js";
import { draftKey, readDraft, writeDraft, clearDraft } from "../lib/drafts.js";
import { tools, insertion, isBlock } from "../lib/markdownTools.js";
import Author from "../components/molecules/Author.jsx";
import Markdown from "../components/molecules/Markdown.jsx";

export default function Editor() {
  const { id } = useParams();
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return id ? (
    <EditLoader key={id} id={id} user={user} />
  ) : (
    <EditorForm key="new" user={user} />
  );
}
function EditLoader({ id, user }) {
  const { article, error, status, loading, load } = useArticle(id);
  if (loading)
    return (
      <p className="status" role="status">
        記事を読み込み中です。
      </p>
    );
  if (error)
    return (
      <div className="status error" role="alert">
        {error}{" "}
        {status !== 404 && (
          <button className="button secondary" onClick={load}>
            再試行
          </button>
        )}{" "}
        <Link to="/">一覧へ戻る</Link>
      </div>
    );
  if (article.author !== user.name)
    return (
      <section className="status">
        <h1>編集できません</h1>
        <p>投稿者本人のみ編集できます。</p>
        <Link className="button" to="/">
          記事一覧へ戻る
        </Link>
      </section>
    );
  return <EditorForm key={id} user={user} article={article} />;
}
function EditorForm({ user, article }) {
  const edit = !!article,
    id = article?.id;
  const navigate = useNavigate();
  const { setNotice, resetView, leaveGuard } = useApp();
  const original = useRef({
    title: article?.title ?? "",
    content: article?.content ?? "",
    category: categories.includes(article?.category) ? article.category : "",
  }).current;
  const originalSignature = article ? signature(article) : null;
  const key = draftKey(user.name, id);
  const [initial] = useState(() => readDraft(key));
  const [pendingDraft, setPendingDraft] = useState(initial.draft);
  const [form, setForm] = useState(original);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [storageError, setStorageError] = useState(initial.error);
  const [savedAt, setSavedAt] = useState("");
  const [saveStatus, setSaveStatus] = useState("未保存");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState("split");
  const [guide, setGuide] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const titleRef = useRef(null),
    bodyRef = useRef(null),
    lock = useRef(false),
    allowLeave = useRef(false),
    timer = useRef(null),
    touched = useRef(false),
    newId = useRef(null);
  const dirty =
    form.title !== original.title ||
    form.content !== original.content ||
    form.category !== original.category;
  const stale =
    !!pendingDraft && edit && pendingDraft.base !== originalSignature;
  const persist = useCallback(() => {
    if (pendingDraft || allowLeave.current || !touched.current) return;
    clearTimeout(timer.current);
    if (!dirty) {
      const err = clearDraft(key);
      setStorageError(err);
      setSavedAt("");
      setSaveStatus(err ? "保存失敗" : "未変更");
      return;
    }
    const now = new Date().toISOString();
    const err = writeDraft(key, {
      ...form,
      savedAt: now,
      base: originalSignature,
      submissionId: newId.current,
    });
    setStorageError(err);
    setSaveStatus(err ? "保存失敗" : "保存済み");
    if (!err) setSavedAt(now);
  }, [pendingDraft, dirty, key, form, originalSignature]);
  useEffect(() => {
    if (pendingDraft || !touched.current) return;
    setSaveStatus(dirty ? "保存待ち…" : "未変更");
    timer.current = setTimeout(persist, 1000);
    return () => clearTimeout(timer.current);
  }, [persist, pendingDraft, dirty]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const permitLeave = useCallback(() => {
    if (lock.current) return false;
    if (allowLeave.current) return true;
    if (
      dirty &&
      !window.confirm("未投稿の変更があります。下書きを保持して移動しますか？")
    )
      return false;
    persist();
    allowLeave.current = true;
    return true;
  }, [dirty, persist]);
  useEffect(() => {
    leaveGuard.current = permitLeave;
    return () => {
      if (leaveGuard.current === permitLeave) leaveGuard.current = null;
    };
  }, [permitLeave, leaveGuard]);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !allowLeave.current &&
      (lock.current || dirty) &&
      currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (blocker.state === "blocked") {
      if (permitLeave()) blocker.proceed();
      else blocker.reset();
    }
  }, [blocker, permitLeave]);
  useEffect(() => {
    const before = (e) => {
      if (dirty && !allowLeave.current) {
        persist();
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const hide = () => {
      if (dirty && !allowLeave.current) persist();
    };
    window.addEventListener("beforeunload", before);
    window.addEventListener("pagehide", hide);
    return () => {
      window.removeEventListener("beforeunload", before);
      window.removeEventListener("pagehide", hide);
    };
  }, [dirty, persist]);
  function change(field, value) {
    touched.current = true;
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
    setError("");
  }
  function restore() {
    if (!pendingDraft) return;
    setForm({
      title: pendingDraft.title,
      content: pendingDraft.content,
      category: categories.includes(pendingDraft.category)
        ? pendingDraft.category
        : "",
    });
    if (!edit && typeof pendingDraft.submissionId === "string")
      newId.current = pendingDraft.submissionId;
    setSavedAt(pendingDraft.savedAt);
    setSaveStatus("復元済み");
    touched.current = true;
    setPendingDraft(null);
  }
  function discard() {
    if (!window.confirm("保存された下書きを破棄しますか？")) return;
    const err = clearDraft(key);
    setStorageError(err);
    if (err) return;
    clearTimeout(timer.current);
    touched.current = false;
    newId.current = null;
    setPendingDraft(null);
    setForm(original);
    setErrors({});
    setError("");
    setSavedAt("");
    setSaveStatus("未保存");
  }
  function revert() {
    if (!window.confirm("編集内容を記事の元の内容に戻しますか？")) return;
    touched.current = true;
    setForm(original);
    setErrors({});
    setError("");
  }
  function apply(kind) {
    const el = bodyRef.current;
    if (!el) return;
    const start = el.selectionStart,
      end = el.selectionEnd;
    let text = insertion(kind, form.content.slice(start, end));
    if (isBlock(kind)) {
      if (start > 0 && form.content[start - 1] !== "\n") text = "\n" + text;
      if (end < form.content.length && form.content[end] !== "\n") text += "\n";
      else if (end === form.content.length) text += "\n";
    }
    const next = form.content.slice(0, start) + text + form.content.slice(end);
    if (next.length > 20000) {
      setErrors((e) => ({
        ...e,
        content: "本文は20,000文字以内にしてください。",
      }));
      return;
    }
    el.focus();
    el.setSelectionRange(start, end);
    let inserted = false;
    try {
      inserted = document.execCommand("insertText", false, text);
    } catch {
      /* use controlled fallback */
    }
    if (!inserted) {
      change("content", next);
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start + text.length, start + text.length);
      });
    } else {
      change("content", el.value);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(form.content);
      setCopyStatus("本文をコピーしました。");
    } catch {
      setCopyStatus("コピーできません。本文を選択してコピーしてください。");
    }
  }
  async function submit(e) {
    e.preventDefault();
    if (lock.current || pendingDraft) return;
    const issues = validate(form.title, form.content);
    setErrors(issues);
    if (issues.title) {
      titleRef.current?.focus();
      return;
    }
    if (issues.content) {
      setMode("split");
      requestAnimationFrame(() => bodyRef.current?.focus());
      return;
    }
    if (edit && !dirty) {
      setError("変更内容がありません。");
      return;
    }
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const payload = {
        title: form.title.trim(),
        content: form.content,
        category: form.category || null,
      };
      if (edit) {
        const latest = await api.get(id);
        if (latest.author !== user.name)
          throw new Error("編集権限がありません。");
        if (signature(latest) !== originalSignature)
          throw new Error(
            "他の操作で記事が変更されています。下書きを保持して一覧から開き直してください。",
          );
        if (
          payload.title === latest.title &&
          payload.content === latest.content &&
          payload.category === (latest.category ?? null)
        )
          throw new Error("変更内容がありません。");
        await api.update(id, {
          ...payload,
          updatedAt: new Date().toISOString(),
        });
      } else {
        const retrying = !!newId.current;
        newId.current ??= crypto.randomUUID();
        const newArticle = {
          id: newId.current,
          ...payload,
          author: user.name,
          createdAt: new Date().toISOString(),
          updatedAt: null,
          initialLikeCount: 0,
          likedBy: [],
        };
        persist();
        let existing = null;
        if (retrying) {
          try {
            existing = await api.get(newId.current);
          } catch (ex) {
            if (ex.status !== 404) throw ex;
          }
        }
        if (existing) {
          if (
            existing.title !== payload.title ||
            existing.content !== payload.content ||
            existing.category !== payload.category ||
            existing.author !== user.name
          )
            throw new Error(
              "前回の投稿が反映済みです。一覧で記事を確認してください。",
            );
        } else await api.create(newArticle);
      }
      clearTimeout(timer.current);
      allowLeave.current = true;
      const cleanupError = clearDraft(key);
      resetView();
      setNotice(
        (edit ? "記事を更新しました。" : "記事を投稿しました。") +
          (cleanupError ? " ただし、" + cleanupError : ""),
      );
      navigate("/");
    } catch (ex) {
      setError(ex.message);
      persist();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <>
      <Link className="back" to="/">
        ← 記事一覧へ戻る
      </Link>
      <section className="editor-panel">
        <div className="eyebrow">KNOWLEDGE EDITOR</div>
        <h1>{edit ? "記事の編集" : "記事を書く"}</h1>
        <Author author={user.name} />
        {edit && (
          <p className="meta">作成日 {displayDate(article.createdAt)}</p>
        )}
        {pendingDraft && (
          <section className="draft-prompt" role="alert">
            <strong>保存された下書きがあります。</strong>
            <p>保存日時：{formatTime(pendingDraft.savedAt)}</p>
            {stale && (
              <p className="error">
                下書き保存後に記事が変更されています。復元した内容を確認してから更新してください。
              </p>
            )}
            <div className="actions">
              <button className="button" onClick={restore}>
                下書きを復元
              </button>
              <button className="button secondary" onClick={discard}>
                下書きを破棄
              </button>
            </div>
          </section>
        )}
        {storageError && (
          <p className="error" role="alert">
            {storageError}
          </p>
        )}
        <form onSubmit={submit} noValidate>
          <fieldset disabled={busy || !!pendingDraft}>
            <div className="form-top">
              <div>
                <label htmlFor="title">
                  タイトル <span className="required">必須</span>
                </label>
                <input
                  id="title"
                  ref={titleRef}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.nativeEvent.isComposing &&
                      e.nativeEvent.keyCode !== 229
                    )
                      e.preventDefault();
                  }}
                  value={form.title}
                  onChange={(e) => change("title", e.target.value)}
                  maxLength={100}
                  placeholder="記事のタイトル"
                  aria-invalid={!!errors.title}
                  aria-describedby="title-count title-error"
                  required
                />
                <div className="field-foot">
                  <span id="title-error" className="error">
                    {errors.title}
                  </span>
                  <span id="title-count">{form.title.length} / 100</span>
                </div>
              </div>
              <div>
                <label htmlFor="category">技術カテゴリ（任意）</label>
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) => change("category", e.target.value)}
                >
                  <option value="">未選択</option>
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="editor-top">
              <strong>
                本文 <span className="required">必須</span>
              </strong>
              <div className="actions">
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setGuide((g) => !g)}
                  aria-expanded={guide}
                >
                  Markdownガイド
                </button>
                <button type="button" className="text-button" onClick={copy}>
                  本文コピー
                </button>
              </div>
            </div>
            {copyStatus && (
              <p role="status" className="muted">
                {copyStatus}
              </p>
            )}
            {guide && (
              <div className="guide">
                <p>記号を入力するか、入力補助ボタンを使用してください。</p>
                {tools.map(([k, label, example]) => (
                  <div key={k}>
                    <strong>{label}</strong>
                    <code>{example}</code>
                  </div>
                ))}
              </div>
            )}
            <div className="mode" role="group" aria-label="表示モード">
              {[
                ["split", "分割表示"],
                ["input", "入力のみ"],
                ["preview", "プレビューのみ"],
              ].map(([m, l]) => (
                <button
                  type="button"
                  key={m}
                  className={mode === m ? "active" : ""}
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className={`editor-columns mode-${mode}`}>
              <section hidden={mode === "preview"} className="input-pane">
                <label htmlFor="content">Markdown入力</label>
                <div
                  className="toolbar"
                  role="group"
                  aria-label="Markdown入力補助"
                >
                  {tools.map(([kind, label, example]) => (
                    <button
                      type="button"
                      key={kind}
                      title={`${label}：${example}`}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => apply(kind)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <textarea
                  id="content"
                  ref={bodyRef}
                  value={form.content}
                  onChange={(e) => change("content", e.target.value)}
                  maxLength={20000}
                  placeholder={
                    "## 見出し\n- リスト\n\n業務の知識や工夫を共有しましょう。"
                  }
                  aria-invalid={!!errors.content}
                  aria-describedby="content-count content-error"
                  required
                />
                <div className="field-foot">
                  <span id="content-error" className="error">
                    {errors.content}
                  </span>
                  <span id="content-count">{form.content.length} / 20,000</span>
                </div>
              </section>
              <section
                hidden={mode === "input"}
                className="preview-pane"
                aria-label="リアルタイムプレビュー"
              >
                <strong>リアルタイムプレビュー</strong>
                <div className="preview-scroll">
                  {form.content.trim() ? (
                    <Markdown content={form.content} />
                  ) : (
                    <p className="muted">
                      本文を入力するとプレビューが表示されます。
                    </p>
                  )}
                </div>
              </section>
            </div>
            <div className="save-state" role="status">
              下書き：{saveStatus}
              {savedAt && `（${formatTime(savedAt)}）`}
            </div>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="editor-actions">
              <div className="actions">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => navigate("/")}
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  className="button secondary"
                  onClick={discard}
                >
                  下書きを破棄
                </button>
                {edit && (
                  <button
                    type="button"
                    className="button secondary"
                    onClick={revert}
                  >
                    元の内容に戻す
                  </button>
                )}
              </div>
              <button
                className="button primary"
                type="submit"
                disabled={edit && !dirty}
              >
                {busy ? "処理中…" : edit ? "更新する" : "投稿する"}
              </button>
            </div>
          </fieldset>
        </form>
      </section>
    </>
  );
}
function formatTime(value) {
  const n = Date.parse(value);
  return Number.isFinite(n)
    ? new Intl.DateTimeFormat("ja-JP", {
        dateStyle: "short",
        timeStyle: "medium",
        timeZone: "Asia/Tokyo",
      }).format(n)
    : "不明";
}
