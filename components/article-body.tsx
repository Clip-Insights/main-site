import { MDXContent } from "./mdx-content";
export function ArticleBody({ code }: { code: string }) { return <div className="prose"><MDXContent code={code}/></div>; }
