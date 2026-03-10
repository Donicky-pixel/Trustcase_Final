interface PageHeaderProps {
  title: string;
  lastUpdated: string;
}

export function PageHeader({ title, lastUpdated }: PageHeaderProps) {
  return (
    <div className="mb-8 pb-6 border-b border-border">
      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">{title}</h1>
      <p className="text-sm text-muted-foreground">最後更新：{lastUpdated}</p>
    </div>
  );
}
