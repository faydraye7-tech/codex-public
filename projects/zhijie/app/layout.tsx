import "./globals.css";
export const metadata={title:'知界 · 每日认知边界拓展',description:'从每天的阅读和三道练习中，发现下一步值得探索的问题。',icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="zh-CN"><body>{children}</body></html>}
