// Renders plain-text product copy typed in the admin panel:
//   "## Heading"           → a small heading
//   "- item"               → a bullet list
//   "a | b | c" rows       → a table (the first row is the header)
//   blank line             → a new paragraph
// Everything is rendered as text, never as HTML.

type Block =
  | { kind: "h"; text: string }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "table"; rows: string[][] };

function parse(src: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ kind: "p", text: para.join(" ") });
    para = [];
  };

  for (const raw of src.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    const last = blocks[blocks.length - 1];
    if (!line) { flush(); continue; }
    if (line.startsWith("## ")) { flush(); blocks.push({ kind: "h", text: line.slice(3) }); continue; }
    if (/^[-•]\s+/.test(line)) {
      flush();
      const item = line.replace(/^[-•]\s+/, "");
      if (last?.kind === "ul") last.items.push(item);
      else blocks.push({ kind: "ul", items: [item] });
      continue;
    }
    if (line.includes(" | ")) {
      flush();
      const cells = line.split(" | ").map((c) => c.trim());
      if (last?.kind === "table") last.rows.push(cells);
      else blocks.push({ kind: "table", rows: [cells] });
      continue;
    }
    para.push(line);
  }
  flush();
  return blocks;
}

export function RichText({ text }: { text: string }) {
  const blocks = parse(text);
  return (
    <div className="space-y-3 text-muted">
      {blocks.map((b, i) => {
        if (b.kind === "h") return <h3 key={i} className="pt-2 font-sans text-sm font-bold uppercase tracking-[0.14em] text-leaf-800">{b.text}</h3>;
        if (b.kind === "p") return <p key={i}>{b.text}</p>;
        if (b.kind === "ul")
          return (
            <ul key={i} className="space-y-1.5 pl-1">
              {b.items.map((it, j) => (
                <li key={j} className="flex gap-2.5"><span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-turmeric-500" />{it}</li>
              ))}
            </ul>
          );
        const [head, ...rows] = b.rows;
        return (
          <div key={i} className="-mx-1 overflow-x-auto">
            <table className="w-full min-w-[18rem] border-collapse text-left text-sm">
              <thead>
                <tr>{head.map((c, j) => <th key={j} scope="col" className="border-b-2 border-leaf-200 px-2 py-2 font-semibold text-leaf-800">{c}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((r, j) => (
                  <tr key={j} className="border-b border-leaf-100">{r.map((c, k) => <td key={k} className="px-2 py-1.5 align-top">{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
