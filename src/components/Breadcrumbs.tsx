import React from "react";

interface BreadcrumbsProps {
  path: string;
  onNavigate: (path: string) => void;
}

export function Breadcrumbs({ path, onNavigate }: BreadcrumbsProps) {
  const parts = path.split("/").filter(Boolean);
  const breadcrumbs = parts.map((part, index) => {
    const currentPath = "/" + parts.slice(0, index + 1).join("/");
    return { name: part, path: currentPath };
  });

  return (
    <nav className="flex items-center space-x-2 py-4 px-6 border-b" data-test-id="breadcrumbs">
      <button
        onClick={() => onNavigate("/")}
        className="text-muted-foreground hover:text-foreground transition-colors"
      >
        root
      </button>
      {breadcrumbs.map((crumb, index) => (
        <React.Fragment key={crumb.path}>
          <span className="text-muted-foreground">/</span>
          <button
            onClick={() => onNavigate(crumb.path)}
            className={`hover:underline ${index === breadcrumbs.length - 1 ? "font-semibold text-foreground" : "text-muted-foreground"}`}
          >
            {crumb.name}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
}
