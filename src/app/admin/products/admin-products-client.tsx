"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Upload, Check, AlertCircle, RefreshCw, Trash2, Eye, EyeOff } from "lucide-react";

type BookRecord = {
  id: string;
  slug: string | null;
  title: string;
  author: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  category: string;
  is_active: boolean;
  is_featured: boolean;
  is_demo: boolean;
  file_path: string | null;
  created_at: string;
};

export default function AdminProductsClient() {
  const [books, setBooks] = useState<BookRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("CBSE Class 10");
  const [slug, setSlug] = useState("pyq");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("59");
  const [file, setFile] = useState<File | null>(null);

  const [busy, setBusy] = useState(false);
  const [seedBusy, setSeedBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadProducts() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/books");
      const json = await res.json() as { success?: boolean; data?: BookRecord[]; error?: string };
      if (res.ok && json.success) {
        setBooks(json.data || []);
      }
    } catch {
      // Products list load error
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/books")
      .then((res) => res.json())
      .then((json: { success?: boolean; data?: BookRecord[] }) => {
        if (mounted && json?.success) {
          setBooks(json.data || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  async function seedDemoProducts() {
    if (seedBusy) return;
    setSeedBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/demo-products", { method: "POST" });
      const result = await response.json() as { success?: boolean; error?: string; message?: string };
      if (!response.ok || !result.success) throw new Error(result.error || "Could not seed demo products.");
      setMessage(result.message || "Four original demo PDFs uploaded and linked to products.");
      await loadProducts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Failed to seed demo products.");
    } finally {
      setSeedBusy(false);
    }
  }

  async function toggleStatus(bookId: string, currentActive: boolean) {
    try {
      const res = await fetch(`/api/admin/books/${bookId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !currentActive }),
      });
      if (res.ok) {
        setBooks((current) =>
          current.map((b) => (b.id === bookId ? { ...b, is_active: !currentActive } : b))
        );
      }
    } catch {
      // Toggle failure
    }
  }

  async function deleteProduct(bookId: string) {
    if (!confirm("Are you sure you want to deactivate this product?")) return;
    try {
      const res = await fetch(`/api/admin/books/${bookId}`, { method: "DELETE" });
      if (res.ok) {
        setBooks((current) =>
          current.map((b) => (b.id === bookId ? { ...b, is_active: false } : b))
        );
      }
    } catch {
      // Archive failure
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || busy) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const body = new FormData();
      body.set("title", title);
      body.set("category", category);
      body.set("slug", slug);
      body.set("description", description);
      body.set("price", price);
      body.set("file", file);

      const response = await fetch("/api/admin/books/upload", { method: "POST", body });
      const result = await response.json() as { success?: boolean; error?: string };
      if (!response.ok || !result.success) throw new Error(result.error || "Upload failed.");

      setMessage("PDF uploaded securely and product published to catalogue.");
      setTitle("");
      setDescription("");
      setFile(null);
      await loadProducts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.category.toLowerCase().includes(search.toLowerCase()) ||
      (b.slug && b.slug.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <main className="min-h-screen bg-[#f7f2ea] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-[#e3d6c6] pb-6">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-sm font-bold text-[#6e1f3d]">
              ← Back to Admin Console
            </Link>
          </div>
          <Link href="/study-material" className="text-xs font-semibold text-[#765e68] hover:text-[#6e1f3d]">
            View Public Catalogue →
          </Link>
        </header>

        {/* Demo Seed Section */}
        <section className="mt-8 rounded-3xl border border-amber-300 bg-amber-50/70 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="rounded-full bg-amber-200 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-900">
                Payment Testing & Demo Materials
              </span>
              <h2 className="mt-3 font-serif text-2xl font-bold text-amber-950">Seed Official Demo Study Resources</h2>
              <p className="mt-1 max-w-xl text-xs leading-6 text-amber-900/80">
                Instantly uploads 4 original, publication-quality Class 10 demo PDFs to private storage and configures them in the catalogue (PYQ ₹59, Repeated Topics ₹49, Important Questions ₹39, Board Exam Guide ₹39).
              </p>
            </div>
            <button
              type="button"
              onClick={seedDemoProducts}
              disabled={seedBusy}
              className="inline-flex items-center gap-2 rounded-full bg-[#6e1f3d] px-6 py-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#54152e] disabled:opacity-60"
            >
              <RefreshCw size={14} className={seedBusy ? "animate-spin" : ""} />
              {seedBusy ? "Uploading & seeding..." : "Upload 4 Demo PDFs & Seed"}
            </button>
          </div>
          {message && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-green-100 p-3 text-xs text-green-900">
              <Check size={16} /> {message}
            </div>
          )}
          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-100 p-3 text-xs text-red-900">
              <AlertCircle size={16} /> {error}
            </div>
          )}
        </section>

        {/* Upload Form */}
        <section className="mt-8 rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-7 sm:p-9 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#a17b58]">Catalogue Management</span>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#3b1023]">Publish a New Study Material PDF</h2>
          <p className="mt-2 text-xs leading-6 text-[#765e68]">
            Uploaded PDFs are stored in the private Supabase Storage bucket. Access is strictly unlocked via authenticated short-lived signed URLs after payment confirmation.
          </p>

          <form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#3b1023]">Product Title *</label>
              <input
                required
                minLength={2}
                maxLength={160}
                placeholder="e.g. 10 Years of Mathematics PYQs"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3 text-sm outline-none focus:border-[#6e1f3d]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3b1023]">Category *</label>
              <input
                required
                maxLength={60}
                placeholder="e.g. CBSE Class 10"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3 text-sm outline-none focus:border-[#6e1f3d]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3b1023]">Storefront Product Key</label>
              <select
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3 text-sm outline-none focus:border-[#6e1f3d]"
              >
                <option value="pyq">10 Years of PYQs (pyq)</option>
                <option value="repeated">Most Repeated Topics (repeated)</option>
                <option value="important">Important Questions (important)</option>
                <option value="guide">Board Exam Guide (guide)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3b1023]">Price in INR *</label>
              <input
                required
                type="number"
                min="0"
                max="10000"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3 text-sm outline-none focus:border-[#6e1f3d]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#3b1023]">Description</label>
              <textarea
                maxLength={4000}
                rows={3}
                placeholder="Detailed educational syllabus coverage, chapter breakdown, and hints..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3 text-sm outline-none focus:border-[#6e1f3d]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#3b1023]">Digital PDF File (Max 25 MB) *</label>
              <input
                required
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-2 block w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3 text-sm outline-none file:mr-4 file:rounded-full file:border-0 file:bg-[#6e1f3d] file:px-4 file:py-1.5 file:text-xs file:font-bold file:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={busy || !file}
                className="flex items-center justify-center gap-2 rounded-full bg-[#6e1f3d] px-8 py-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#54152e] disabled:opacity-60"
              >
                <Upload size={15} />
                {busy ? "Uploading to secure storage..." : "Upload PDF and Publish Product"}
              </button>
            </div>
          </form>
        </section>

        {/* Existing Products List */}
        <section className="mt-8 rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-7 sm:p-9 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eee5d9] pb-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#3b1023]">Current Catalogue Items</h2>
              <p className="text-xs text-[#765e68]">{books.length} total products in database</p>
            </div>
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-full border border-[#e3d6c6] bg-white px-4 py-2 text-xs outline-none focus:border-[#6e1f3d]"
            />
          </div>

          {loading ? (
            <p className="mt-6 text-xs text-[#765e68]">Loading catalogue...</p>
          ) : filteredBooks.length === 0 ? (
            <p className="mt-6 text-xs text-[#765e68]">No matching products found.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#eee5d9] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#8b727a]">
                    <th className="py-3 font-bold">Product</th>
                    <th className="py-3 font-bold">Category</th>
                    <th className="py-3 font-bold">Price</th>
                    <th className="py-3 font-bold">Status</th>
                    <th className="py-3 font-bold">Type</th>
                    <th className="py-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee5d9]">
                  {filteredBooks.map((b) => (
                    <tr key={b.id} className="hover:bg-[#faf6f0]">
                      <td className="py-3">
                        <p className="font-bold text-[#3b1023]">{b.title}</p>
                        <p className="text-[10px] text-[#8b727a] font-mono">{b.slug || "no-slug"}</p>
                      </td>
                      <td className="py-3 text-[#765e68]">{b.category}</td>
                      <td className="py-3 font-serif font-bold text-[#3b1023]">₹{Number(b.price).toFixed(0)}</td>
                      <td className="py-3">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          b.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"
                        }`}>
                          {b.is_active ? "Active" : "Archived"}
                        </span>
                      </td>
                      <td className="py-3">
                        {b.is_demo ? (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-900">
                            DEMO
                          </span>
                        ) : (
                          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[9px] font-bold text-blue-900">
                            PROD
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => toggleStatus(b.id, b.is_active)}
                            title={b.is_active ? "Deactivate" : "Activate"}
                            className="p-1 text-[#765e68] hover:text-[#6e1f3d]"
                          >
                            {b.is_active ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(b.id)}
                            title="Archive product"
                            className="p-1 text-[#765e68] hover:text-red-700"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
