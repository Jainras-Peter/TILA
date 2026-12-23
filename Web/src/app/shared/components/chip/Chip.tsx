export function ChipList({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item} className="rounded-field bg-fill px-2.5 py-1.5 text-caption font-semibold leading-tight">{item}</li>
      ))}
    </ul>
  );
}
