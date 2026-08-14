import { useMemo } from "react";
import katex from "katex";

/** 行内或独立公式。用法：<TeX math="\frac{1}{2}" /> 或 <TeX block math="..." /> */
export function TeX({ math, block = false }: { math: string; block?: boolean }) {
  const html = useMemo(
    () =>
      katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
      }),
    [math, block]
  );
  return block ? (
    <div className="my-3 overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span dangerouslySetInnerHTML={{ __html: html }} />
  );
}
