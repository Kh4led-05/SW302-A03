export default function Header({ title, onAddDay }) {
  return (
    <header className="border-b border-accent bg-primary px-6 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-accent">{title}</h1>
        <button
          type="button"
          onClick={onAddDay}
          className="rounded bg-accent px-4 py-2 font-medium text-surface hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          Add day
        </button>
      </div>
    </header>
  );
}