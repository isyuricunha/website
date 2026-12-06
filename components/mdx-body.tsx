import { compileMDX } from "next-mdx-remote/rsc";

import { mdxComponents } from "./mdx-components";

export async function MdxBody({ source }: { source: string }) {
  const { content } = await compileMDX({ source, components: mdxComponents });

  return (
    <div className="drop-cap mdx-body mt-10 space-y-5 text-ink-soft [&_a]:text-riso [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-black [&_h2]:text-ink [&_h3]:mt-8 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-ink">
      {content}
    </div>
  );
}
