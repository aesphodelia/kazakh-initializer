"use client"

import * as React from "react"
import { Send, Bot, User, Globe, MessageSquare } from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

interface Message {
    id: string
    role: "user" | "assistant"
    content: string
    responses?: {
        english: string
        user_language: string
    }
    detected_language?: string
}

export function ChatInterface() {
    const [messages, setMessages] = React.useState<Message[]>([])
    const [input, setInput] = React.useState("")
    const [isLoading, setIsLoading] = React.useState(false)
    const [model, setModel] = React.useState("gpt-5-mini")
    const scrollAreaRef = React.useRef<HTMLDivElement>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || isLoading) return

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
        }

        setMessages((prev) => [...prev, userMessage])
        setInput("")
        setIsLoading(true)

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    messages: [...messages, userMessage],
                    model: model,
                }),
            })

            if (!response.ok) {
                throw new Error("Failed to send message")
            }

            const data = await response.json()

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: data.responses.english, // Default display content
                responses: data.responses,
                detected_language: data.detected_language,
            }

            setMessages((prev) => [...prev, assistantMessage])
        } catch (error) {
            console.error("Error:", error)
            // Add error message handling if needed
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card className="w-full h-full flex flex-col shadow-xl border-primary/10">
            <CardHeader className="border-b bg-card/50 p-4 shrink-0">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Avatar className="h-10 w-10 border-2 border-primary/20">
                            <AvatarImage src="/bot-avatar.png" />
                            <AvatarFallback>AI</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <h2 className="text-lg font-semibold">Chatbot</h2>
                            <p className="text-xs text-muted-foreground">Detailed responses in En/Kz/Ru</p>
                        </div>
                    </div>
                    <Select value={model} onValueChange={setModel}>
                        <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="Select Model" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="gpt-5-mini">GPT-5 Mini</SelectItem>
                            <SelectItem value="gpt-5-nano">GPT-5 Nano</SelectItem>
                            <SelectItem value="local">Local</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-hidden relative">
                <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
                    <div className="flex flex-col gap-4 pb-4">
                        {messages.length === 0 && (
                            <div className="flex h-[300px] flex-col items-center justify-center text-muted-foreground opacity-50 space-y-4">
                                <Bot className="h-12 w-12" />
                                <p>Start a conversation to detect languages...</p>
                            </div>
                        )}
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={cn(
                                    "flex gap-3",
                                    message.role === "user" ? "flex-row-reverse" : "flex-row"
                                )}
                            >
                                <Avatar className="h-8 w-8 mt-1">
                                    {message.role === "user" ? (
                                        <>
                                            <AvatarImage src="/user-avatar.png" />
                                            <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                                        </>
                                    ) : (
                                        <>
                                            <AvatarImage src="/bot-avatar.png" />
                                            <AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback>
                                        </>
                                    )}
                                </Avatar>
                                <div
                                    className={cn(
                                        "flex flex-col gap-2 max-w-[80%] rounded-lg p-4",
                                        message.role === "user"
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted"
                                    )}
                                >
                                    {message.role === "assistant" && message.responses ? (
                                        <div className="space-y-4">
                                            {/* English Response */}
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-1 text-xs font-medium opacity-70">
                                                    <Globe className="h-3 w-3" /> English
                                                </div>
                                                <p className="text-sm leading-relaxed">{message.responses.english}</p>
                                            </div>

                                            {/* Separator */}
                                            <div className="h-px bg-border/50" />

                                            {/* Native Response */}
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-1 text-xs font-medium opacity-70">
                                                    <MessageSquare className="h-3 w-3" />
                                                    {message.detected_language ?
                                                        message.detected_language.charAt(0).toUpperCase() + message.detected_language.slice(1)
                                                        : 'Detected Language'}
                                                </div>
                                                <p className="text-sm leading-relaxed">{message.responses.user_language}</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-sm leading-relaxed">{message.content}</p>
                                    )}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex gap-3">
                                <Avatar className="h-8 w-8 mt-1">
                                    <AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback>
                                </Avatar>
                                <div className="bg-muted rounded-lg p-4">
                                    <div className="flex gap-1 items-center">
                                        <span className="w-2 h-2 bg-primary/50 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                        <span className="w-2 h-2 bg-primary/50 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                        <span className="w-2 h-2 bg-primary/50 rounded-full animate-bounce"></span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
            <CardFooter className="p-4 border-t bg-card shrink-0">
                <form onSubmit={handleSubmit} className="flex w-full gap-2">
                    <Input
                        placeholder="Type your message..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isLoading}
                        className="flex-1"
                    />
                    <Button type="submit" disabled={isLoading || !input.trim()}>
                        {isLoading ? "Sending..." : <Send className="h-4 w-4" />}
                        <span className="sr-only">Send message</span>
                    </Button>
                </form>
            </CardFooter>
        </Card>
    )
}
