import { cn } from "@/lib/utils";

interface TOCItem {
  id: string;
  title: string;
}

interface TableOfContentsProps {
  items: TOCItem[];
}

export function TableOfContents({ items }: TableOfContentsProps) {
  const handleClick = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <nav className="bg-muted/50 rounded-lg p-4 mb-8">
      <h2 className="text-sm font-semibold text-foreground mb-3">目錄</h2>
      <ol className="space-y-1.5 list-decimal list-inside">
        {items.map((item, index) => (
          <li key={item.id}>
            <button
              onClick={() => handleClick(item.id)}
              className={cn(
                "text-sm text-muted-foreground hover:text-primary transition-colors",
                "text-left"
              )}
            >
              {item.title}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
