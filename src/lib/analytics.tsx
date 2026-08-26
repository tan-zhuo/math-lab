import { Analytics } from "@vercel/analytics/react";
import { matchPath, useLocation } from "react-router-dom";

// 路由模板列表：用于把「实际路径」归并成「路由」再上报，
// 例如 /concept/fractions、/concept/prime 都归到 /concept/:id 一条，
// 否则 Vercel 后台会被上百个概念页的独立路径淹没。
// 新增路由时需与 App.tsx 里的 <Route path> 保持同步。
const ROUTE_PATTERNS = [
  "/",
  "/path",
  "/train",
  "/train/:id",
  "/primary",
  "/junior",
  "/senior",
  "/university",
  "/university/:subPath",
  "/graduate",
  "/graduate/:subPath",
  "/olympiad",
  "/frontier",
  "/concept/:id",
  "/lab/:id",
  "/settings",
];

function toRoute(pathname: string): string {
  for (const pattern of ROUTE_PATTERNS) {
    if (matchPath(pattern, pathname)) return pattern;
  }
  return "/404";
}

/**
 * Vercel Web Analytics（流量监控）。
 *
 * 本站用 HashRouter，真实地址永远是 /#/concept/xxx，浏览器地址栏的 pathname 恒为 /，
 * 自动埋点会把所有访问算成同一个页面。所以这里显式传 route/path
 * （传了 route 就会自动关闭 SDK 的自动埋点），由路由变化驱动上报。
 */
export function VercelAnalytics() {
  const { pathname } = useLocation();
  return <Analytics route={toRoute(pathname)} path={pathname} />;
}
