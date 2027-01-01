import type { Metadata } from 'next'
export const metadata: Metadata = {title:"此生由我 · 人生模拟器",description:"为自己书写一生。私人文字养成游戏。",manifest:'/game.webmanifest',icons:{icon:'/favicon.svg',apple:'/life192.png'}}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="zh-Hans"><head><meta name="theme-color" content="#f2f6ed"/><link rel="stylesheet" href="/life.css?v=72"/></head><body style={{margin:0}}>{children}</body></html>}
