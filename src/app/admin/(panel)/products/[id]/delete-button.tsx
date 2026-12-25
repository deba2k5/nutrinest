"use client";

export function DeleteButton({ name }: { name: string }) {
  return (
    <button
      className="btn !min-h-10 bg-chilli-500/10 text-sm text-chilli-600 hover:bg-chilli-500 hover:text-white"
      onClick={(e) => {
        if (!confirm(`Delete “${name}”? Past orders keep their details. To hide it for now, untick “Visible in the store” instead.`)) e.preventDefault();
      }}
    >
      Delete
    </button>
  );
}
