"use client"

import dynamic from "next/dynamic"
import React, { useEffect, useState } from "react"

const CustomizerApp = dynamic(() => import("../client/src/App.jsx"), {
  ssr: false,
  loading: () => null,
})

export default function CustomizerPage() {
  const [height, setHeight] = useState<number>(600)

  useEffect(() => {
    const footer = document.querySelector('footer') as HTMLElement | null
    const prevFooterDisplay = footer?.style.display
    if (footer) footer.style.display = 'none'

    const compute = () => {
      const header = document.querySelector('header') as HTMLElement | null
      const headerH = header?.offsetHeight ?? 0
      const h = Math.max(300, window.innerHeight - headerH)
      setHeight(h)
    }
    compute()
    window.addEventListener('resize', compute)
    return () => {
      window.removeEventListener('resize', compute)
    }
  }, [])

  return (
    <div style={{ height, width: "100%", overflow: "hidden", position: "relative", paddingLeft: 4 }}>
      {/* Ensure the R3F app fills this container instead of using 100vh */}
      <style jsx global>{`
        .app { height: 100% !important; }
        /* Hide footer only on the /customizer route to avoid SSR flash */
        body:has(main div:has(> div) > div:has(> div) > div:has(> div)) footer { display: none !important; }
        /* Force the left editor tabs to be visible under the header */
        .editortabs-container {
          position: fixed !important;
          top: 112px; /* header ~64px + extra spacing */
          left: 12px;
          z-index: 100;
          transform: none !important;
          opacity: 1 !important;
        }
        .tab-btn { width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; }
        .tab-btn img { width: 70%; height: 70%; object-fit: contain; }
        /* Position picker panels next to the left tabs and above the canvas */
        .aipicker-container, .filepicker-container {
          position: fixed;
          left: 96px;
          top: 96px;
          z-index: 20;
        }
        .filtertabs-container, .download-btn { z-index: 15; position: relative; }
      `}</style>
      <CustomizerApp />
    </div>
  )
}
