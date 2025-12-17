"use client"

import * as React from "react"
import { ChatInterface } from "@/components/chat-interface"
import { DetectionInterface } from "@/components/detection-interface"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ModeToggle } from "@/components/mode-toggle"

// Export definitions to be available if needed elsewhere, though usually kept in component file
interface ModelResult {
  model: string
  result?: {
    kazakh: number
    russian: number
    other: number
    primary_lang: string
  }
  error?: string
}

interface DetectionResult {
  models: ModelResult[]
  ensemble: {
    probabilities: {
      kazakh: number
      russian: number
      other: number
    }
    primary_lang: string
  }
}

export default function Home() {
  // State for Tabs persistence
  const [activeTab, setActiveTab] = React.useState("chat")

  // State for DetectionInterface
  const [detectInput, setDetectInput] = React.useState("")
  const [detectResult, setDetectResult] = React.useState<DetectionResult | null>(null)
  const [isDetectLoading, setIsDetectLoading] = React.useState(false)

  return (
    <main className="flex h-screen flex-col bg-background overflow-hidden">
      <header className="flex items-center justify-between px-6 py-3 border-b shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <span className="bg-primary text-primary-foreground px-2 py-0.5 rounded text-sm">AI</span>
            Kazakh ID
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <ModeToggle />
        </div>
      </header>

      <div className="flex-1 overflow-hidden flex flex-col p-4 md:p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full w-full max-w-7xl mx-auto">
          <div className="flex justify-center mb-6 shrink-0">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="chat">Chatbot</TabsTrigger>
              <TabsTrigger value="detection">Language Detection</TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 min-h-0 relative">
            <div className={activeTab === 'chat' ? 'h-full flex flex-col' : 'hidden h-full'}>
              <ChatInterface />
            </div>

            <div className={activeTab === 'detection' ? 'h-full flex flex-col' : 'hidden h-full'}>
              <DetectionInterface
                input={detectInput}
                setInput={setDetectInput}
                result={detectResult}
                setResult={setDetectResult}
                isLoading={isDetectLoading}
                setIsLoading={setIsDetectLoading}
              />
            </div>
          </div>
        </Tabs>
      </div>
    </main>
  )
}
