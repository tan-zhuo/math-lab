import { Suspense } from "react";
import { Link, useParams } from "react-router-dom";
import { conceptById, conceptComponent } from "../content/registry";

/** 独立实验室：全宽展示某个概念的内容，专注玩可视化。 */
export function LabPage() {
  const { id } = useParams<{ id: string }>();
  const meta = id ? conceptById.get(id) : undefined;

  if (!meta) {
    return (
      <div className="py-20 text-center text-zinc-500">
        没有这个实验室。
        <Link to="/" className="text-indigo-500 ml-2">返回首页</Link>
      </div>
    );
  }

  const Body = conceptComponent(meta);

  return (
    <div className="max-w-5xl mx-auto px-4 pb-24 pt-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">🧪 {meta.title}</h1>
        <Link
          to={`/concept/${meta.id}`}
          className="text-sm text-indigo-500 hover:underline"
        >
          查看完整讲解 →
        </Link>
      </div>
      {Body ? (
        <Suspense
          fallback={
            <div className="py-20 text-center text-zinc-500 animate-pulse">
              加载中…
            </div>
          }
        >
          <Body />
        </Suspense>
      ) : (
        <div className="py-20 text-center text-zinc-500">内容建设中 🚧</div>
      )}
    </div>
  );
}
