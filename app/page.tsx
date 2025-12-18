'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

import {
  Info,
  Download,
  Copy,
  Loader2,
  ChevronDown,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Database,
  Zap,
  Bot,
  Sparkles,
} from 'lucide-react'

// Types
interface Agent {
  id: string
  name: string
  type: string
  role: string
  description: string
}

interface Tool {
  name: string
  purpose: string
  callsPerMonth: number
}

interface KnowledgeBase {
  required: boolean
  description: string
  estimatedSize: string
}

interface UsagePatterns {
  sessionsPerMonth: number
  queriesPerSession: number
  totalQueriesPerMonth: number
  kbRetrievalsPerMonth: number
  estimatedTokensPerMonth: number
}

interface CostItem {
  name: string
  quantity: number
  unitCost: number
  total: number
  description: string
}

interface CostCategory {
  category: string
  subtotal: number
  items: CostItem[]
}

interface CalculatorResult {
  agentArchitecture: {
    totalAgents: number
    agents: Agent[]
    connections: string[]
  }
  knowledgeBase: KnowledgeBase
  tools: Tool[]
  usagePatterns: UsagePatterns
  costBreakdown: CostCategory[]
  monthlyCost: number
  annualCost: number
  confidence: 'high' | 'medium' | 'low'
}

// Example prompts
const EXAMPLE_PROMPTS = [
  'Customer support chatbot with knowledge base and email integration',
  'HR chatbot for resume screening with Slack notifications',
  'Research agent that analyzes documents and exports to Google Sheets',
]

// Logarithmic scale for sessions/month
const logarithmicScale = (value: number): number => {
  const min = 100
  const max = 100000
  return Math.round(min * Math.pow(max / min, value / 100))
}

const reverseLogarithmicScale = (value: number): number => {
  const min = 100
  const max = 100000
  return Math.round((Math.log(value / min) / Math.log(max / min)) * 100)
}

// Helper function to format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Helper function to format numbers with commas
const formatNumber = (num: number): string => {
  return num.toLocaleString('en-US')
}

// Animated counter component
function AnimatedCounter({ value, duration = 800 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    let startTime: number
    let animationFrameId: number

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)

      setDisplayValue(Math.floor(value * progress))

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate)
      } else {
        setDisplayValue(value)
      }
    }

    animationFrameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrameId)
  }, [value, duration])

  return <>{formatCurrency(displayValue)}</>
}

// Architecture visualization component
function ArchitectureVisualization({ result }: { result: CalculatorResult }) {
  const agentsByType = useMemo(() => {
    const grouped: Record<string, Agent[]> = {}
    result.agentArchitecture.agents.forEach((agent) => {
      if (!grouped[agent.type]) grouped[agent.type] = []
      grouped[agent.type].push(agent)
    })
    return grouped
  }, [result.agentArchitecture.agents])

  return (
    <div className="w-full space-y-4">
      <div className="grid grid-cols-1 gap-4">
        {Object.entries(agentsByType).map(([type, agents]) => (
          <div key={type} className="flex items-start gap-3 p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <Bot className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-slate-100 mb-1">{type}</h4>
              <div className="space-y-2">
                {agents.map((agent) => (
                  <div key={agent.id} className="text-sm">
                    <p className="font-medium text-slate-200">{agent.name}</p>
                    <p className="text-slate-400">{agent.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        {result.knowledgeBase.required && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <Database className="w-5 h-5 text-amber-400 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-slate-100 mb-1">Knowledge Base</h4>
              <p className="text-slate-400 text-sm">{result.knowledgeBase.description}</p>
              <Badge className="mt-2 bg-amber-500/20 text-amber-300 border-amber-400">
                {result.knowledgeBase.estimatedSize}
              </Badge>
            </div>
          </div>
        )}

        {result.tools.length > 0 && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <Zap className="w-5 h-5 text-green-400 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold text-slate-100 mb-2">Tools & Integrations</h4>
              <div className="space-y-1">
                {result.tools.map((tool) => (
                  <p key={tool.name} className="text-sm text-slate-400">
                    {tool.name} - {tool.purpose}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Cost breakdown table component
function CostBreakdownTable({ costBreakdown }: { costBreakdown: CostCategory[] }) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())

  const toggleRow = (id: string) => {
    const newSet = new Set(expandedRows)
    if (newSet.has(id)) {
      newSet.delete(id)
    } else {
      newSet.add(id)
    }
    setExpandedRows(newSet)
  }

  const totalCost = costBreakdown.reduce((sum, cat) => sum + cat.subtotal, 0)

  return (
    <div className="w-full space-y-4">
      {costBreakdown.map((category, categoryIdx) => (
        <div key={category.category} className="space-y-2">
          <div className="grid grid-cols-4 gap-4 px-4 py-2 bg-slate-800/30 rounded-lg font-semibold text-slate-200">
            <div>Item</div>
            <div className="text-right">Qty</div>
            <div className="text-right">Unit Cost</div>
            <div className="text-right">Total</div>
          </div>

          {category.items.map((item, itemIdx) => {
            const rowId = `${categoryIdx}-${itemIdx}`
            return (
              <div key={rowId}>
                <div
                  className={cn(
                    'grid grid-cols-4 gap-4 px-4 py-3 rounded-lg cursor-pointer transition-colors',
                    categoryIdx % 2 === 0 ? 'bg-slate-900/30' : 'bg-slate-800/20',
                    'hover:bg-slate-800/40'
                  )}
                  onClick={() => toggleRow(rowId)}
                >
                  <div className="font-medium text-slate-200 flex items-center gap-2">
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 transition-transform text-slate-400',
                        expandedRows.has(rowId) && 'rotate-180'
                      )}
                    />
                    {item.name}
                  </div>
                  <div className="text-right text-slate-300">{formatNumber(item.quantity)}</div>
                  <div className="text-right text-slate-300">{formatCurrency(item.unitCost)}</div>
                  <div className="text-right font-semibold text-blue-400">{formatCurrency(item.total)}</div>
                </div>

                {expandedRows.has(rowId) && (
                  <div className="px-4 py-3 bg-slate-800/10 border-l-2 border-blue-500 text-slate-400 text-sm ml-2">
                    {item.description}
                  </div>
                )}
              </div>
            )
          })}

          <div className="grid grid-cols-4 gap-4 px-4 py-2 font-semibold text-slate-100 bg-slate-800/40 rounded-lg">
            <div>{category.category} Subtotal</div>
            <div></div>
            <div></div>
            <div className="text-right text-blue-300">{formatCurrency(category.subtotal)}</div>
          </div>
        </div>
      ))}

      <Separator className="my-4" />

      <div className="grid grid-cols-4 gap-4 px-4 py-3 font-bold text-lg bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30 rounded-lg">
        <div className="text-slate-100">Total Monthly Cost</div>
        <div></div>
        <div></div>
        <div className="text-right text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
          {formatCurrency(totalCost)}
        </div>
      </div>
    </div>
  )
}

// Pie chart component (simple CSS-based)
function PieChart({ data }: { data: Array<{ name: string; value: number; color: string }> }) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  let currentAngle = 0

  const segments = data.map((item) => {
    const percentage = (item.value / total) * 100
    const angle = (item.value / total) * 360
    const startAngle = currentAngle
    const endAngle = currentAngle + angle

    const startRad = (startAngle * Math.PI) / 180
    const endRad = (endAngle * Math.PI) / 180

    const x1 = Math.cos(startRad)
    const y1 = Math.sin(startRad)
    const x2 = Math.cos(endRad)
    const y2 = Math.sin(endRad)

    const largeArc = angle > 180 ? 1 : 0

    const path = `M 0 0 L ${x1} ${y1} A 1 1 0 ${largeArc} 1 ${x2} ${y2} Z`

    currentAngle = endAngle

    return { ...item, percentage, path }
  })

  return (
    <div className="flex items-center justify-center gap-8">
      <svg width="200" height="200" viewBox="-1.2 -1.2 2.4 2.4" className="flex-shrink-0">
        {segments.map((segment, idx) => (
          <path key={idx} d={segment.path} fill={segment.color} stroke="#1e293b" strokeWidth="0.05" />
        ))}
      </svg>

      <div className="space-y-2">
        {segments.map((segment) => (
          <div key={segment.name} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: segment.color }} />
            <span className="text-sm text-slate-300">
              {segment.name}: {segment.percentage.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// Summary card component
function SummaryCard({ result, isAnnual }: { result: CalculatorResult; isAnnual: boolean }) {
  const displayCost = isAnnual ? result.annualCost : result.monthlyCost
  const costBreakdownData = result.costBreakdown.map((cat, idx) => {
    const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4']
    return {
      name: cat.category,
      value: cat.subtotal,
      color: colors[idx % colors.length],
    }
  })

  const confidenceColors = {
    high: 'bg-green-500/20 text-green-300 border-green-400',
    medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-400',
    low: 'bg-red-500/20 text-red-300 border-red-400',
  }

  const costDrivers = result.costBreakdown
    .flatMap((cat) => cat.items)
    .sort((a, b) => b.total - a.total)
    .slice(0, 3)

  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-slate-400 text-sm font-medium mb-2">
          {isAnnual ? 'Annual' : 'Monthly'} Cost Estimate
        </p>
        <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 mb-4">
          <AnimatedCounter value={displayCost} />
        </div>
        <Badge className={cn('mx-auto', confidenceColors[result.confidence])}>
          {result.confidence.charAt(0).toUpperCase() + result.confidence.slice(1)} Confidence
        </Badge>
      </div>

      <Separator />

      <div className="space-y-4">
        <h4 className="font-semibold text-slate-100">Cost Distribution</h4>
        <PieChart data={costBreakdownData} />
      </div>

      <Separator />

      <div className="space-y-4">
        <h4 className="font-semibold text-slate-100">Top Cost Drivers</h4>
        <div className="space-y-3">
          {costDrivers.map((driver, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <TrendingUp className="w-4 h-4 text-blue-400 mt-1 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-slate-200 text-sm font-medium">{driver.name}</p>
                <p className="text-slate-400 text-xs">
                  {formatCurrency(driver.total)} / {isAnnual ? 'year' : 'month'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <h4 className="font-semibold text-slate-100 mb-3">Usage Summary</h4>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-slate-800/30 p-3 rounded-lg">
            <p className="text-slate-400 text-xs">Sessions/Month</p>
            <p className="text-slate-100 font-semibold">{formatNumber(result.usagePatterns.sessionsPerMonth)}</p>
          </div>
          <div className="bg-slate-800/30 p-3 rounded-lg">
            <p className="text-slate-400 text-xs">Queries/Session</p>
            <p className="text-slate-100 font-semibold">{result.usagePatterns.queriesPerSession}</p>
          </div>
          <div className="bg-slate-800/30 p-3 rounded-lg">
            <p className="text-slate-400 text-xs">Total Queries/Month</p>
            <p className="text-slate-100 font-semibold">{formatNumber(result.usagePatterns.totalQueriesPerMonth)}</p>
          </div>
          <div className="bg-slate-800/30 p-3 rounded-lg">
            <p className="text-slate-400 text-xs">Est. Tokens/Month</p>
            <p className="text-slate-100 font-semibold">{formatNumber(result.usagePatterns.estimatedTokensPerMonth)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Main page component
export default function HomePage() {
  const [problemStatement, setProblemStatement] = useState('')
  const [sessionsPerMonth, setSessionsPerMonth] = useState(50) // Slider value 0-100
  const [queriesPerSession, setQueriesPerSession] = useState([10]) // Using array for slider
  const [modelPreference, setModelPreference] = useState('GPT-4')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CalculatorResult | null>(null)
  const [isAnnual, setIsAnnual] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)

  // Calculate actual sessions/month from slider
  const actualSessionsPerMonth = logarithmicScale(sessionsPerMonth)

  // Character count
  const charCount = problemStatement.length
  const maxChars = 2000

  // Handle calculate
  const handleCalculate = async () => {
    if (!problemStatement.trim()) {
      setError('Please describe your app idea')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: problemStatement,
          agent_id: '6943de9b3cc5fbe223b0274c',
          user_id: 'calculator-user',
          session_id: `session-${Date.now()}`,
        }),
      })

      const data = await response.json()

      if (data.success && data.response) {
        // Handle response - it's already parsed by the API route
        let agentResult = data.response

        // If it's nested in a result field, unwrap it
        if (agentResult.result && typeof agentResult.result === 'object') {
          agentResult = agentResult.result
        }

        setResult(agentResult as CalculatorResult)
      } else {
        setError(data.error || 'Failed to calculate estimate')
      }
    } catch (err) {
      setError('Network error. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Handle export to clipboard
  const handleExportClipboard = () => {
    if (!result) return

    const costSummary = result.costBreakdown
      .map((cat) => `${cat.category}: ${formatCurrency(cat.subtotal)}`)
      .join('\n')

    const text = `Lyzr Credit Calculator Estimate

Problem: ${problemStatement}

Configuration:
- Sessions/Month: ${formatNumber(actualSessionsPerMonth)}
- Queries/Session: ${queriesPerSession[0]}
- Model: ${modelPreference}

Monthly Cost: ${formatCurrency(result.monthlyCost)}
Annual Cost: ${formatCurrency(result.annualCost)}

Cost Breakdown:
${costSummary}

Confidence: ${result.confidence}`

    navigator.clipboard.writeText(text).then(() => {
      setShowExportMenu(false)
      // Show success feedback (simple alert since no toast)
      alert('Estimate copied to clipboard!')
    })
  }

  // Handle export to PDF (simplified - generates downloadable text)
  const handleExportPDF = () => {
    if (!result) return

    const costSummary = result.costBreakdown.map((cat) => `${cat.category}: ${formatCurrency(cat.subtotal)}`).join('\n')

    const text = `Lyzr Credit Calculator Estimate

Problem: ${problemStatement}

Configuration:
- Sessions/Month: ${formatNumber(actualSessionsPerMonth)}
- Queries/Session: ${queriesPerSession[0]}
- Model: ${modelPreference}

Monthly Cost: ${formatCurrency(result.monthlyCost)}
Annual Cost: ${formatCurrency(result.annualCost)}

Cost Breakdown:
${costSummary}

Confidence: ${result.confidence}

Generated: ${new Date().toLocaleString()}`

    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lyzr-estimate-${Date.now()}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setShowExportMenu(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-purple-400" />
            <div>
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
                Lyzr Credit Calculator
              </h1>
              <p className="text-sm text-slate-400">Estimate your AI agent infrastructure costs</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Error display */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-red-200">{error}</p>
            </div>
          </div>
        )}

        {/* Main grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Input Panel - 40% on desktop */}
          <div className="lg:col-span-2 space-y-6">
            {/* Problem Input Card */}
            <Card className="border-slate-700 bg-slate-800/30 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-blue-400" />
                  Problem Statement
                </CardTitle>
                <CardDescription>Describe your app idea or use case</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="e.g., Customer support chatbot with knowledge base and email integration..."
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value.slice(0, maxChars))}
                  className="min-h-[150px] resize-none bg-slate-900/50 border-slate-600 text-slate-100 placeholder-slate-500"
                />

                {/* Character counter */}
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{charCount} / {maxChars} characters</span>
                  <Progress value={(charCount / maxChars) * 100} className="w-32 h-1" />
                </div>

                {/* Example prompts */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Example prompts
                  </label>
                  <Select value="" onValueChange={(value) => setProblemStatement(value)}>
                    <SelectTrigger className="bg-slate-900/50 border-slate-600 text-slate-100">
                      <SelectValue placeholder="Select an example..." />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      {EXAMPLE_PROMPTS.map((prompt, idx) => (
                        <SelectItem key={idx} value={prompt} className="text-slate-100">
                          {prompt.substring(0, 50)}...
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Configuration Panel */}
            <Card className="border-slate-700 bg-slate-800/30 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-400" />
                  Configuration
                </CardTitle>
                <CardDescription>Adjust your usage assumptions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Sessions per month slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-slate-200">Sessions per Month</label>
                    <Badge variant="outline" className="bg-purple-500/20 text-purple-300 border-purple-400">
                      {formatNumber(actualSessionsPerMonth)}
                    </Badge>
                  </div>
                  <Slider
                    value={[sessionsPerMonth]}
                    onValueChange={(value) => setSessionsPerMonth(value[0])}
                    min={0}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                  <p className="text-xs text-slate-400">100 - 100,000 (logarithmic scale)</p>
                </div>

                {/* Queries per session slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-slate-200">Queries per Session</label>
                    <Badge variant="outline" className="bg-blue-500/20 text-blue-300 border-blue-400">
                      {queriesPerSession[0]}
                    </Badge>
                  </div>
                  <Slider
                    value={queriesPerSession}
                    onValueChange={setQueriesPerSession}
                    min={1}
                    max={50}
                    step={1}
                    className="w-full"
                  />
                </div>

                {/* Model preference dropdown */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-200">Model Preference</label>
                  <Select value={modelPreference} onValueChange={setModelPreference}>
                    <SelectTrigger className="bg-slate-900/50 border-slate-600 text-slate-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      <SelectItem value="GPT-5" className="text-slate-100">
                        GPT-5
                      </SelectItem>
                      <SelectItem value="GPT-4.1" className="text-slate-100">
                        GPT-4.1
                      </SelectItem>
                      <SelectItem value="GPT-4" className="text-slate-100">
                        GPT-4
                      </SelectItem>
                      <SelectItem value="GPT-4 Mini" className="text-slate-100">
                        GPT-4 Mini
                      </SelectItem>
                      <SelectItem value="GPT-4 Nano" className="text-slate-100">
                        GPT-4 Nano
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Calculate Button */}
            <Button
              onClick={handleCalculate}
              disabled={loading || !problemStatement.trim()}
              className={cn(
                'w-full h-12 text-base font-semibold rounded-lg transition-all',
                'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'flex items-center justify-center gap-2'
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Calculate Credits
                </>
              )}
            </Button>
          </div>

          {/* Results Panel - 60% on desktop */}
          {result && (
            <div className="lg:col-span-3 space-y-6">
              {/* Summary Card */}
              <Card className="border-slate-700 bg-slate-800/30 backdrop-blur-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-green-400" />
                      Cost Summary
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">Annual</span>
                      <Switch checked={isAnnual} onCheckedChange={setIsAnnual} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <SummaryCard result={result} isAnnual={isAnnual} />
                </CardContent>
              </Card>

              {/* Architecture & Cost Breakdown Tabs */}
              <Tabs defaultValue="architecture" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-slate-800/30">
                  <TabsTrigger value="architecture">Architecture</TabsTrigger>
                  <TabsTrigger value="breakdown">Cost Breakdown</TabsTrigger>
                </TabsList>

                {/* Architecture Tab */}
                <TabsContent value="architecture" className="space-y-4">
                  <Card className="border-slate-700 bg-slate-800/30 backdrop-blur-md">
                    <CardHeader>
                      <CardTitle>Inferred Architecture</CardTitle>
                      <CardDescription>
                        {result.agentArchitecture.totalAgents} agent(s) detected
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ArchitectureVisualization result={result} />
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Cost Breakdown Tab */}
                <TabsContent value="breakdown" className="space-y-4">
                  <Card className="border-slate-700 bg-slate-800/30 backdrop-blur-md">
                    <CardHeader>
                      <CardTitle>Detailed Cost Breakdown</CardTitle>
                      <CardDescription>Click rows to see calculation details</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <CostBreakdownTable costBreakdown={result.costBreakdown} />
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              {/* Export Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  variant="outline"
                  className="flex-1 border-slate-600 hover:bg-slate-800/50 text-slate-200"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export Estimate
                </Button>
              </div>

              {/* Export Menu */}
              {showExportMenu && (
                <Card className="border-slate-700 bg-slate-800/50">
                  <CardContent className="p-4 space-y-2">
                    <Button
                      onClick={handleExportClipboard}
                      variant="ghost"
                      className="w-full justify-start text-slate-200 hover:bg-slate-700"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy to Clipboard
                    </Button>
                    <Button
                      onClick={handleExportPDF}
                      variant="ghost"
                      className="w-full justify-start text-slate-200 hover:bg-slate-700"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download as Text
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Empty state when no results */}
          {!result && !loading && (
            <div className="lg:col-span-3 flex items-center justify-center">
              <Card className="border-slate-700 bg-slate-800/30 backdrop-blur-md w-full max-w-md">
                <CardContent className="p-12 text-center space-y-4">
                  <Sparkles className="w-12 h-12 text-slate-400 mx-auto" />
                  <h3 className="text-lg font-semibold text-slate-200">Ready to Calculate?</h3>
                  <p className="text-slate-400 text-sm">
                    Describe your app idea and configure your usage assumptions above to get a cost estimate.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/50 backdrop-blur-sm mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-slate-400">
            <div>
              <h4 className="font-semibold text-slate-200 mb-2">Pricing Reference</h4>
              <ul className="space-y-1">
                <li>Agent Runtime: Starting at $0.01/session</li>
                <li>Knowledge Base: $3/month (small)</li>
                <li>LLM Tokens: ~$0.06 per 1K tokens</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 mb-2">Factors</h4>
              <ul className="space-y-1">
                <li>Sessions per month</li>
                <li>Queries per session</li>
                <li>Model complexity</li>
                <li>Knowledge base size</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 mb-2">About Lyzr</h4>
              <p>AI agent infrastructure platform for building production-ready agents at scale.</p>
            </div>
          </div>

          <Separator className="my-6 bg-slate-700" />

          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
            <p>Lyzr Credit Calculator v1.0</p>
            <p>Estimates are based on current pricing and may vary</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
