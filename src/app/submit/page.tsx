"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormPage } from "@/components/shared/FormPage";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/shared/Button";
import { Alert } from "@/components/shared/Alert";
import { cardClassName, inputClassName, labelClassName } from "@/components/shared/formStyles";

const CATEGORY_OPTIONS = [
  "Education",
  "Medical",
  "Emergency Relief",
  "Community",
  "Religious",
  "Other",
] as const;

export default function SubmitPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const fd = new FormData(form);
    const urlsRaw = (fd.get("urls") as string) || "";
    const urls = urlsRaw
      .split("\n")
      .map((u) => u.trim())
      .filter(Boolean);

    const body = {
      title: fd.get("title"),
      description: fd.get("description"),
      creatorName: fd.get("creatorName"),
      creatorEmail: fd.get("creatorEmail"),
      organization: fd.get("organization") || undefined,
      country: fd.get("country"),
      category: fd.get("category"),
      goalAmount: parseFloat(fd.get("goalAmount") as string),
      currency: fd.get("currency") || "USD",
      beneficiary: fd.get("beneficiary") || undefined,
      urls: urls.length ? urls : undefined,
    };

    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed to submit");
      router.push("/queue");
    } catch {
      setError("Submission failed. Check database connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <FormPage
      title="Submit Campaign"
      description="Create a new campaign for compliance review"
    >
      {error && <Alert variant="error">{error}</Alert>}

      <form
        onSubmit={handleSubmit}
        className={`space-y-4 p-4 sm:p-6 ${cardClassName}`}
      >
        <FormField label="Title" name="title" required />
        <FormField
          label="Description"
          name="description"
          required
          textarea
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Creator name" name="creatorName" required />
          <FormField
            label="Creator email"
            name="creatorEmail"
            type="email"
            required
          />
        </div>
        <FormField label="Organization" name="organization" />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Country" name="country" required />
          <div>
            <label htmlFor="category" className={labelClassName}>
              Category
            </label>
            <select
              id="category"
              name="category"
              required
              defaultValue=""
              className={inputClassName}
            >
              <option value="" disabled>
                Select a category
              </option>
              {CATEGORY_OPTIONS.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Goal amount"
            name="goalAmount"
            type="number"
            required
          />
          <FormField label="Currency" name="currency" defaultValue="USD" />
        </div>
        <FormField label="Beneficiary" name="beneficiary" />
        <div>
          <label htmlFor="urls" className={labelClassName}>
            URLs (one per line)
          </label>
          <textarea
            id="urls"
            name="urls"
            rows={3}
            className={inputClassName}
            placeholder="https://example.org"
          />
        </div>
        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Submitting..." : "Submit Campaign"}
        </Button>
      </form>
    </FormPage>
  );
}
