export function EmptyState({ text = "Content is being prepared. Please check back soon or contact us for details." }: { text?: string }) {
  return <p className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">{text}</p>;
}
