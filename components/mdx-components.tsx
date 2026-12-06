import type { ReactNode } from "react";

function Image({ src, alt }: { src?: string; alt?: string }) {
  return (
    <span className="mdx-plate my-4">
      <img
        src={src}
        alt={alt ?? ""}
        className="border border-ink-line"
      />
    </span>
  );
}

function ExpandableSection({
  title,
  heading,
  children,
}: {
  title?: string;
  heading?: string;
  children?: ReactNode;
}) {
  return (
    <details className="my-4 border border-ink-line p-4">
      <summary className="font-display text-lg font-bold text-ink">
        {title ?? heading}
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

function ComparisonTable({ children }: { children?: ReactNode }) {
  return <div className="my-4 overflow-x-auto">{children}</div>;
}

function ItemGrid({ children }: { children?: ReactNode }) {
  return <div className="my-4 grid gap-4 sm:grid-cols-2">{children}</div>;
}

function NowProject({ children }: { children?: ReactNode }) {
  return <div className="my-4 border-l-2 border-riso pl-4">{children}</div>;
}

function Callout({
  children,
}: {
  type?: string;
  children?: ReactNode;
}) {
  return (
    <aside className="my-4 border-l-4 border-riso p-4 text-ink-soft">
      {children}
    </aside>
  );
}

export const mdxComponents = {
  Image,
  ExpandableSection,
  ComparisonTable,
  ItemGrid,
  NowProject,
  Callout,
};
