'use client'
import {useEffect} from 'react'
export default function Game(){useEffect(()=>{if(document.getElementById('lifescript'))return
const s=document.createElement('script');s.src='/life.js?v=72';s.id='lifescript';document.body.appendChild(s)},[])
return <div id="life" suppressHydrationWarning><div className="loading">此生由我</div></div>}
