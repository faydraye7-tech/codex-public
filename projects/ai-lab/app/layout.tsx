import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "Faydra's AI Lab",
 description: "保持好奇，把想法变成作品。Faydra 的个人实验档案。",
};
export default function RootLayout({children}: {children:React.ReactNode}) {
 return <html lang="zh-CN"><body>{children}</body></html>;
}
