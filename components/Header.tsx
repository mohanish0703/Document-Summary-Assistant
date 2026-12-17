export function Header() {
  return (
    <header className="mx-auto flex max-w-5xl items-center gap-3 border-b border-black/10 px-5 py-5">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <path fill="#4338ca" d="M1 5h22v6H1zm4 9h26v6H5zm-4 9h16v6H1z"/>
      </svg>
      <span className="text-lg font-semibold tracking-tight">Document Summary Assistant</span>
    </header>
  );
}
