"use client";

import { useActionState } from "react";
import { submitInquiry, type InquiryState } from "./actions";

const initialState: InquiryState = { status: "idle" };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitInquiry, initialState);
  const values = state.values ?? {};

  if (state.status === "success") {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-7 shadow-sm" role="status">
        <h2 className="text-2xl font-bold text-navy">Inquiry sent</h2>
        <p className="mt-3 leading-7 text-slate-600">{state.message}</p>
      </div>
    );
  }

  return (
    <form key={JSON.stringify(values)} action={formAction} className="rounded-lg border border-slate-200 bg-white p-7 shadow-sm" noValidate>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Full name" name="name" required error={state.errors?.name} defaultValue={values.name} />
        <Field label="Organization" name="organization" defaultValue={values.organization} />
        <Field label="Email" name="email" type="email" required error={state.errors?.email} defaultValue={values.email} />
        <Field label="Phone" name="phone" type="tel" defaultValue={values.phone} />
        <label className="md:col-span-2">
          <span className="text-sm font-bold text-navy">Inquiry type</span>
          <select name="inquiryType" defaultValue={values.inquiryType} className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-4 py-3">
            <option>Request quotation</option>
            <option>Submit tender requirement</option>
            <option>Ask about products</option>
            <option>Ask about services</option>
          </select>
        </label>
        <label className="md:col-span-2">
          <span className="text-sm font-bold text-navy">Message</span>
          <textarea
            name="message"
            required
            defaultValue={values.message}
            aria-invalid={Boolean(state.errors?.message)}
            className="focus-ring mt-2 min-h-40 w-full rounded-md border border-slate-300 px-4 py-3"
            placeholder="Briefly describe your project scope, BOQ, product requirement, or deadline."
          />
          {state.errors?.message ? <span className="mt-1 block text-sm text-red-600">{state.errors.message}</span> : null}
        </label>
        <label className="hidden" aria-hidden="true">
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="focus-ring mt-6 rounded-md bg-navy px-6 py-3 text-sm font-bold text-white hover:bg-steel disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Sending…" : "Submit Inquiry"}
      </button>
      {state.status === "error" && state.message ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  error,
  defaultValue
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  error?: string;
  defaultValue?: string;
}) {
  return (
    <label>
      <span className="text-sm font-bold text-navy">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        aria-invalid={Boolean(error)}
        className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-4 py-3"
      />
      {error ? <span className="mt-1 block text-sm text-red-600">{error}</span> : null}
    </label>
  );
}
