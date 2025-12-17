"use client"

import * as React from "react"
import { Search, BarChart3, Languages } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"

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

interface DetectionInterfaceProps {
    input: string
    setInput: (value: string) => void
    result: DetectionResult | null
    setResult: (result: DetectionResult | null) => void
    isLoading: boolean
    setIsLoading: (loading: boolean) => void
}

export function DetectionInterface({
    input, setInput, result, setResult, isLoading, setIsLoading
}: DetectionInterfaceProps) {
    const handleDetect = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || isLoading) return

        setIsLoading(true)
        try {
            const response = await fetch("/api/detect", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: input }),
            })

            if (!response.ok) throw new Error("Detection failed")

            const data = await response.json()
            setResult(data)
        } catch (error) {
            console.error("Error:", error)
        } finally {
            setIsLoading(false)
        }
    }

    const getLanguageColor = (lang: string) => {
        switch (lang) {
            case "kazakh": return "bg-blue-500"
            case "russian": return "bg-red-500"
            default: return "bg-gray-500"
        }
    }

    const ProbabilityBar = ({ label, value, colorClass }: { label: string, value: number, colorClass: string }) => (
        <div className="flex items-center gap-2 text-sm w-full">
            <span className="w-16 capitalize font-medium text-muted-foreground">{label}</span>
            <Progress value={value * 100} className="h-2 flex-1" indicatorClassName={colorClass} />
            <span className="w-12 text-right font-mono">{(value * 100).toFixed(1)}%</span>
        </div>
    )

    return (
        <div className="flex flex-col h-full gap-4 w-full max-w-5xl mx-auto">
            <Card className="shadow-lg shrink-0">
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-2">
                        <Languages className="h-5 w-5 text-primary" />
                        <h2 className="text-lg font-semibold">Language Detection Analysis</h2>
                    </div>
                    <p className="text-sm text-muted-foreground">Analyze text with multiple models to detect language probabilities.</p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleDetect} className="flex flex-col gap-4">
                        <Textarea
                            placeholder="Enter text to analyze (e.g., Сәлем, қалайсың?)"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={isLoading}
                            className="min-h-[120px] resize-none text-base"
                        />
                        <div className="flex justify-end">
                            <Button type="submit" disabled={isLoading || !input.trim()} className="w-full md:w-auto">
                                {isLoading ? "Analyzing..." : <><Search className="h-4 w-4 mr-2" /> Analyze Text</>}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <div className="flex-1 min-h-0 flex flex-col">
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                        <Card className="md:col-span-1 shadow-md border-primary/20">
                            <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex justify-center py-4"><Skeleton className="h-8 w-24 rounded-full" /></div>
                                <div className="space-y-3">
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-full" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="md:col-span-2 shadow-md">
                            <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
                            <CardContent className="space-y-4">
                                <Skeleton className="h-24 w-full rounded-lg" />
                                <Skeleton className="h-24 w-full rounded-lg" />
                                <Skeleton className="h-24 w-full rounded-lg" />
                            </CardContent>
                        </Card>
                    </div>
                ) : result ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
                        {/* Main Ensemble Result */}
                        <Card className="md:col-span-1 shadow-md bg-zinc-50/50 dark:bg-zinc-900/50 border-primary/20 flex flex-col">
                            <CardHeader>
                                <h3 className="font-semibold flex items-center gap-2">
                                    <BarChart3 className="h-4 w-4" /> Ensemble Result
                                </h3>
                            </CardHeader>
                            <CardContent className="space-y-6 flex-1">
                                <div className="text-center py-4">
                                    <div className="text-sm text-muted-foreground mb-1">Combined Prediction</div>
                                    <Badge className={`text-xl px-4 py-1 capitalize ${getLanguageColor(result.ensemble.primary_lang)}`}>
                                        {result.ensemble.primary_lang}
                                    </Badge>
                                </div>
                                <div className="space-y-3">
                                    <ProbabilityBar label="Kazakh" value={result.ensemble.probabilities.kazakh} colorClass="bg-blue-500" />
                                    <ProbabilityBar label="Russian" value={result.ensemble.probabilities.russian} colorClass="bg-red-500" />
                                    <ProbabilityBar label="Other" value={result.ensemble.probabilities.other} colorClass="bg-gray-500" />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Individual Models */}
                        <Card className="md:col-span-2 shadow-md flex flex-col overflow-hidden h-full">
                            <CardHeader className="border-b pb-3 shrink-0">
                                <h3 className="font-semibold">Individual Model Analysis</h3>
                            </CardHeader>
                            <ScrollArea className="flex-1 p-4">
                                <div className="grid grid-cols-1 gap-4">
                                    {result.models.map((model) => (
                                        <div key={model.model} className="p-4 rounded-lg border bg-card/50 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
                                            {model.error ? (
                                                <div className="flex flex-col gap-2">
                                                    <div className="font-medium capitalize flex items-center gap-2 text-destructive">
                                                        {model.model} (Error)
                                                    </div>
                                                    <p className="text-xs text-destructive/80 font-mono bg-destructive/10 p-2 rounded">{model.error}</p>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div className="font-medium capitalize flex items-center gap-2">
                                                            {model.model}
                                                            {model.result && model.result.primary_lang === result.ensemble.primary_lang && (
                                                                <div className="w-1.5 h-1.5 rounded-full bg-green-500" title="Agrees with ensemble" />
                                                            )}
                                                        </div>
                                                        {model.result && (
                                                            <Badge variant="outline" className="text-xs uppercase">
                                                                {model.result.primary_lang}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    {model.result && (
                                                        <div className="space-y-2">
                                                            <ProbabilityBar label="Kazakh" value={model.result.kazakh} colorClass="bg-blue-500/80" />
                                                            <ProbabilityBar label="Russian" value={model.result.russian} colorClass="bg-red-500/80" />
                                                            <ProbabilityBar label="Other" value={model.result.other} colorClass="bg-gray-500/80" />
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </Card>
                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                        Enter text above to start analysis
                    </div>
                )}
            </div>
        </div>
    )
}
