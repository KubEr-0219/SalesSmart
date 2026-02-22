'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger, DialogClose } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { HiOutlineMagnifyingGlass, HiOutlineClock, HiOutlineCog6Tooth, HiChevronDown, HiChevronUp, HiOutlineClipboard, HiOutlineTrash, HiOutlineArrowPath, HiOutlinePrinter, HiOutlineBuildingOffice2, HiOutlineExclamationTriangle, HiOutlineShieldCheck, HiOutlineUsers, HiOutlinePresentationChartBar, HiOutlineCheck, HiOutlineSparkles, HiOutlineChevronRight } from 'react-icons/hi2'
import { FiTarget, FiTrendingUp, FiUser, FiAlertCircle, FiCheckCircle } from 'react-icons/fi'

// ============================================================
// TYPES
// ============================================================

interface PainPoint {
  title: string
  severity: string
  description: string
  evidence: string
}

interface CurrentTool {
  tool_name: string
  category: string
  weaknesses: string
}

interface DecisionMaker {
  name: string
  title: string
  background: string
  priorities: string
  approach_strategy: string
}

interface ValueProposition {
  proposition: string
  mapped_pain_point: string
}

interface ObjectionHandling {
  objection: string
  response: string
}

interface IntelligenceReport {
  company_overview?: {
    company_name?: string
    overview?: string
    size?: string
    industry?: string
    culture?: string
    recent_news?: string[]
    careers_activity?: string
    hiring_volume?: string
    key_facts?: string[]
  }
  pain_points?: {
    pain_points?: PainPoint[]
    summary?: string
  }
  competitor_intel?: {
    current_tools?: CurrentTool[]
    positioning_opportunities?: string[]
    switching_signals?: string
    integration_needs?: string[]
  }
  decision_makers?: {
    decision_makers?: DecisionMaker[]
    org_structure?: string
    budget_authority?: string
  }
  pitch?: {
    opening_hook?: string
    value_propositions?: ValueProposition[]
    competitor_positioning?: string
    roi_projection?: string
    objection_handling?: ObjectionHandling[]
    call_to_action?: string
    email_template?: string
  }
}

interface SavedReport {
  id: string
  company_name: string
  industry: string
  date: string
  data: IntelligenceReport
}

interface AppSettings {
  atsProductInfo: string
  defaultIndustry: string
}

// ============================================================
// CONSTANTS
// ============================================================

const MANAGER_AGENT_ID = '6999621ba63b170a3b817118'

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Manufacturing', 'Retail',
  'Education', 'Real Estate', 'Energy', 'Telecommunications', 'Media',
  'Transportation', 'Hospitality', 'Agriculture', 'Pharmaceutical', 'Consulting'
]

const LOADING_MESSAGES = [
  'Researching company...',
  'Analyzing pain points...',
  'Identifying competitors...',
  'Profiling decision makers...',
  'Crafting pitch strategy...'
]

const SAMPLE_DATA: IntelligenceReport = {
  company_overview: {
    company_name: 'Acme Corp',
    overview: 'Acme Corp is a mid-market technology company specializing in enterprise SaaS solutions for HR management. Founded in 2015, the company has grown rapidly through organic growth and two strategic acquisitions. They serve over 2,000 customers across North America and Europe, with a focus on mid-to-large enterprises in the 500-5,000 employee range.',
    size: '1,200 employees',
    industry: 'Technology / HR Tech',
    culture: 'Innovation-driven, collaborative culture with emphasis on employee development and work-life balance. They have a hybrid work model with offices in San Francisco, Austin, and London.',
    recent_news: [
      'Raised $85M Series C funding in Q3 2024',
      'Launched AI-powered candidate matching feature',
      'Expanded to European market with London office opening',
      'Named in Forbes Cloud 100 Rising Stars list'
    ],
    careers_activity: 'Currently hiring across engineering, sales, and customer success teams. 45 open positions listed, with emphasis on senior engineering roles and enterprise sales.',
    hiring_volume: 'High - 45 open positions, up 30% from last quarter',
    key_facts: [
      'ARR: $120M estimated',
      'Founded: 2015',
      'HQ: San Francisco, CA',
      'Key investors: Sequoia, a16z',
      'Customer base: 2,000+ enterprises'
    ]
  },
  pain_points: {
    pain_points: [
      {
        title: 'Scaling Recruitment Operations',
        severity: 'Critical',
        description: 'With 45 open positions and rapid growth, their current ATS cannot keep pace with the volume of applications and the complexity of multi-region hiring workflows.',
        evidence: 'Job postings show multiple urgent hiring needs; LinkedIn posts from HR team mention "overwhelmed" and "manual processes".'
      },
      {
        title: 'Candidate Experience Gaps',
        severity: 'High',
        description: 'Glassdoor reviews mention slow response times and inconsistent communication during the interview process, suggesting their current system lacks automated candidate engagement.',
        evidence: '3.2/5 Glassdoor rating for interview experience; multiple reviews cite "never heard back" and "long wait times".'
      },
      {
        title: 'Data-Driven Hiring Decisions',
        severity: 'High',
        description: 'Despite being a tech company, their hiring analytics appear limited. No evidence of predictive hiring models or advanced reporting capabilities in their current stack.',
        evidence: 'Recent job posting for "Head of People Analytics" suggests they lack internal capability; blog posts mention wanting to be "more data-driven in hiring".'
      },
      {
        title: 'Integration Complexity',
        severity: 'Medium',
        description: 'Their tech stack includes multiple HR tools that may not be well-integrated, creating data silos between recruitment, onboarding, and HRIS systems.',
        evidence: 'Job descriptions mention proficiency in 5+ different HR tools; engineering blog discusses "integration challenges" with HR systems.'
      }
    ],
    summary: 'Acme Corp is experiencing significant growing pains in their talent acquisition function. Their rapid scaling has exposed limitations in their current ATS, particularly around volume handling, candidate experience, and analytics. These pain points create a strong opportunity for a modern, integrated ATS solution.'
  },
  competitor_intel: {
    current_tools: [
      {
        tool_name: 'Greenhouse',
        category: 'ATS',
        weaknesses: 'Limited AI capabilities, expensive per-seat pricing model, slow to add new features. Users report clunky reporting interface.'
      },
      {
        tool_name: 'LinkedIn Recruiter',
        category: 'Sourcing',
        weaknesses: 'High cost, limited integration with their ATS, duplicate candidate profiles across tools.'
      },
      {
        tool_name: 'HireVue',
        category: 'Video Interviewing',
        weaknesses: 'Separate platform requiring context switching, limited analytics integration with main ATS.'
      }
    ],
    positioning_opportunities: [
      'All-in-one platform vs. their current multi-tool stack reduces complexity and cost',
      'Superior AI matching reduces time-to-hire vs. Greenhouse manual screening',
      'Better candidate engagement tools directly address their Glassdoor feedback',
      'Advanced analytics dashboard provides the data-driven insights they are seeking'
    ],
    switching_signals: 'Their Greenhouse contract is likely up for renewal in Q2 2025 based on typical 2-year enterprise cycles. The hire of a new VP of Talent signals potential tech stack evaluation. Recent complaints on G2 from their team about Greenhouse suggest dissatisfaction.',
    integration_needs: [
      'Workday HRIS integration',
      'Slack notifications',
      'Google Workspace (Calendar, Meet)',
      'LinkedIn Recruiter System Connect',
      'DocuSign for offer management'
    ]
  },
  decision_makers: {
    decision_makers: [
      {
        name: 'Sarah Chen',
        title: 'VP of Talent Acquisition',
        background: 'Former Head of Recruiting at Stripe. 12 years in talent acquisition with deep expertise in scaling recruiting operations at high-growth companies.',
        priorities: 'Reducing time-to-hire, improving candidate experience metrics, building a data-driven recruiting function.',
        approach_strategy: 'Lead with data and analytics capabilities. Reference her Stripe experience where she likely used sophisticated tools. Present ROI metrics around time-to-hire reduction and quality-of-hire improvement.'
      },
      {
        name: 'Michael Rodriguez',
        title: 'Chief People Officer',
        background: 'MBA from Wharton, previously CPO at Zendesk. Known for strategic HR transformation initiatives and employee experience innovation.',
        priorities: 'Strategic workforce planning, employer branding, DEI initiatives, HR technology modernization.',
        approach_strategy: 'Focus on strategic value and platform vision. Emphasize how the ATS supports broader HR transformation goals, DEI reporting, and employer brand consistency.'
      },
      {
        name: 'David Kim',
        title: 'CTO',
        background: 'Engineering background from Google and Meta. Strong opinions on technical architecture and API-first platforms.',
        priorities: 'System reliability, API extensibility, data security, engineering team velocity.',
        approach_strategy: 'Technical deep-dive on architecture, API documentation, security certifications. Emphasize developer experience and integration capabilities.'
      }
    ],
    org_structure: 'VP of Talent Acquisition reports to CPO, who reports to CEO. CTO has influence over technology purchasing decisions and will evaluate technical architecture. Budget approval likely requires CPO + CFO sign-off for deals over $100K ARR.',
    budget_authority: 'CPO holds the primary budget for HR technology. Based on company size and typical HR tech spend ratios, estimated annual HR tech budget is $2-4M. Current ATS spend estimated at $200-400K annually.'
  },
  pitch: {
    opening_hook: 'Sarah, I noticed Acme Corp has 45 open positions and recently raised $85M to fuel growth. Scaling hiring at this pace while maintaining candidate experience is one of the hardest challenges in talent acquisition -- and it is exactly the problem we built our platform to solve.',
    value_propositions: [
      {
        proposition: 'Our AI-powered candidate matching reduces screening time by 60%, processing high-volume applications without sacrificing quality -- directly addressing your scaling challenge.',
        mapped_pain_point: 'Scaling Recruitment Operations'
      },
      {
        proposition: 'Automated candidate engagement sequences with personalized messaging ensure no candidate falls through the cracks, improving your candidate experience scores.',
        mapped_pain_point: 'Candidate Experience Gaps'
      },
      {
        proposition: 'Our predictive analytics dashboard provides real-time insights on pipeline health, source effectiveness, and quality-of-hire metrics -- the data-driven approach your team is building toward.',
        mapped_pain_point: 'Data-Driven Hiring Decisions'
      },
      {
        proposition: 'Native integrations with Workday, Slack, Google Workspace, and LinkedIn Recruiter eliminate the data silos across your current multi-tool stack.',
        mapped_pain_point: 'Integration Complexity'
      }
    ],
    competitor_positioning: 'Unlike Greenhouse, which relies on manual screening and charges per-seat, our platform uses AI to automate the highest-volume tasks while offering predictable pricing that scales with your growth. Companies that switch from Greenhouse to our platform see an average 40% reduction in time-to-hire and 25% cost savings.',
    roi_projection: 'Based on your current hiring volume of 45 positions and estimated $8,000 cost-per-hire, moving to our platform could reduce cost-per-hire by 30% (saving approximately $108,000 annually) while cutting time-to-hire from an estimated 45 days to 27 days. Over 12 months, this translates to approximately $250,000 in total value when factoring in recruiter productivity gains.',
    objection_handling: [
      {
        objection: 'We just invested time setting up Greenhouse and migrating would be disruptive.',
        response: 'We offer a white-glove migration service that typically completes in 2-3 weeks with zero downtime. We handle all data migration, including candidate history and pipeline stages. Our implementation team has completed 200+ Greenhouse migrations specifically.'
      },
      {
        objection: 'Our CTO has concerns about data security and compliance.',
        response: 'We are SOC 2 Type II certified, GDPR compliant, and hold ISO 27001 certification. We offer single-tenant deployment options for enterprise clients and our security architecture has been audited by Deloitte. Happy to arrange a technical deep-dive with your security team.'
      },
      {
        objection: 'The budget is already allocated for this year.',
        response: 'Many of our enterprise clients start with a pilot program that fits within discretionary budgets. We can structure a 90-day proof-of-concept for one hiring team, demonstrating ROI before full budget commitment. This also de-risks the decision for your CFO.'
      }
    ],
    call_to_action: 'I would love to show you a 20-minute demo customized for Acme Corp\'s specific hiring workflow. Would Tuesday or Thursday next week work for a call with you and Michael?',
    email_template: 'Subject: Scaling Acme Corp\'s Hiring from 45 to 100+ Roles\n\nHi Sarah,\n\nCongratulations on Acme Corp\'s Series C -- exciting times ahead! With 45 open positions and plans to scale further, I imagine your team is feeling the pressure to hire faster without compromising candidate quality.\n\nI lead partnerships at [Your ATS], and we have helped companies like [Similar Company] reduce their time-to-hire by 40% while improving candidate satisfaction scores by 35%. Our AI-powered platform is specifically designed for high-growth companies navigating the exact scaling challenges you are facing.\n\nThree things that might interest you:\n- AI candidate matching that processes 10x the applications with better quality outcomes\n- Automated engagement sequences that address the candidate communication gaps\n- Predictive analytics dashboard for the data-driven recruiting function you are building\n\nWould you be open to a brief 20-minute demo? I have customized it for Acme Corp\'s specific use case.\n\nBest regards,\n[Your Name]'
  }
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function parseAgentResponse(result: any): IntelligenceReport | null {
  try {
    let data = result?.response?.result
    if (!data) return null

    if (typeof data === 'string') {
      try {
        data = JSON.parse(data)
      } catch {
        return null
      }
    }

    if (data?.result && typeof data.result === 'object') {
      data = data.result
    }

    if (data?.company_overview || data?.pain_points || data?.competitor_intel || data?.decision_makers || data?.pitch) {
      return data as IntelligenceReport
    }

    return null
  } catch {
    return null
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getSeverityColor(severity: string): string {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return 'bg-[hsl(27,61%,35%)] text-white'
  if (s === 'high') return 'bg-[hsl(36,60%,31%)] text-white'
  if (s === 'medium') return 'bg-[hsl(30,50%,40%)] text-white'
  if (s === 'low') return 'bg-[hsl(20,45%,45%)] text-white'
  return 'bg-muted text-muted-foreground'
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class InlineErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// SUB-COMPONENTS
// ============================================================

function SidebarNav({ activeScreen, onNavigate }: { activeScreen: string; onNavigate: (screen: string) => void }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: HiOutlineMagnifyingGlass },
    { id: 'history', label: 'Report History', icon: HiOutlineClock },
    { id: 'settings', label: 'Settings', icon: HiOutlineCog6Tooth },
  ]

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[260px] bg-[hsl(20,28%,6%)] border-r border-[hsl(20,18%,12%)] flex flex-col z-40">
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-[hsl(36,60%,31%)] flex items-center justify-center">
            <HiOutlineSparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="font-serif text-lg font-semibold tracking-wide text-foreground">ATS Sales Intel</h1>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-1 pl-11">Intelligence Hub</p>
      </div>

      <Separator className="bg-[hsl(20,18%,12%)]" />

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeScreen === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive ? 'bg-[hsl(20,18%,12%)] text-[hsl(36,60%,31%)]' : 'text-muted-foreground hover:bg-[hsl(20,18%,12%)]/50 hover:text-foreground'}`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-[hsl(20,18%,12%)]">
        <div className="rounded-lg bg-[hsl(20,18%,12%)] p-3">
          <p className="text-xs text-muted-foreground mb-2">Powered by</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[hsl(36,60%,31%)]" />
            <span className="text-xs font-medium text-foreground">Sales Intelligence Coordinator</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1 pl-4">Manager Agent with 5 Sub-Agents</p>
        </div>
      </div>
    </aside>
  )
}

function LoadingState({ progress, message }: { progress: number; message: string }) {
  return (
    <div className="space-y-6">
      <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-6 h-6 border-2 border-[hsl(36,60%,31%)] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium text-foreground">{message}</span>
          </div>
          <Progress value={progress} className="h-2 bg-muted" />
          <p className="text-xs text-muted-foreground mt-2">Analyzing across 5 intelligence dimensions...</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4, 5].map((n) => (
          <Card key={n} className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
            <CardHeader className="pb-3">
              <Skeleton className="h-5 w-40" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function CompanyOverviewSection({ data }: { data: IntelligenceReport['company_overview'] }) {
  const [isOpen, setIsOpen] = useState(true)
  if (!data) return null

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
        <CollapsibleTrigger className="w-full">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[hsl(36,60%,31%)]/15 flex items-center justify-center">
                <HiOutlineBuildingOffice2 className="w-5 h-5 text-[hsl(36,60%,31%)]" />
              </div>
              <div className="text-left">
                <CardTitle className="text-base font-serif tracking-wide">Company Overview</CardTitle>
                <CardDescription className="text-xs">{data?.company_name ?? 'Unknown Company'}</CardDescription>
              </div>
            </div>
            {isOpen ? <HiChevronUp className="w-4 h-4 text-muted-foreground" /> : <HiChevronDown className="w-4 h-4 text-muted-foreground" />}
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Industry</p>
                <p className="text-sm font-medium">{data?.industry ?? 'N/A'}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Size</p>
                <p className="text-sm font-medium">{data?.size ?? 'N/A'}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Hiring Volume</p>
                <p className="text-sm font-medium">{data?.hiring_volume ?? 'N/A'}</p>
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Overview</p>
              <div className="text-sm leading-relaxed">{renderMarkdown(data?.overview ?? '')}</div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Culture</p>
              <div className="text-sm leading-relaxed">{renderMarkdown(data?.culture ?? '')}</div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Careers Activity</p>
              <div className="text-sm leading-relaxed">{renderMarkdown(data?.careers_activity ?? '')}</div>
            </div>

            {Array.isArray(data?.recent_news) && data.recent_news.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Recent News</p>
                <ul className="space-y-2">
                  {data.recent_news.map((news, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <HiOutlineChevronRight className="w-3 h-3 mt-1 flex-shrink-0 text-[hsl(36,60%,31%)]" />
                      <span className="leading-relaxed">{news}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(data?.key_facts) && data.key_facts.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Key Facts</p>
                <div className="flex flex-wrap gap-2">
                  {data.key_facts.map((fact, i) => (
                    <Badge key={i} variant="secondary" className="text-xs bg-muted text-foreground border-border">{fact}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

function PainPointsSection({ data }: { data: IntelligenceReport['pain_points'] }) {
  const [isOpen, setIsOpen] = useState(true)
  if (!data) return null

  const painPoints = Array.isArray(data?.pain_points) ? data.pain_points : []

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
        <CollapsibleTrigger className="w-full">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[hsl(27,61%,35%)]/15 flex items-center justify-center">
                <FiTarget className="w-5 h-5 text-[hsl(27,61%,35%)]" />
              </div>
              <div className="text-left">
                <CardTitle className="text-base font-serif tracking-wide">Pain Points Analysis</CardTitle>
                <CardDescription className="text-xs">{painPoints.length} identified pain point{painPoints.length !== 1 ? 's' : ''}</CardDescription>
              </div>
            </div>
            {isOpen ? <HiChevronUp className="w-4 h-4 text-muted-foreground" /> : <HiChevronDown className="w-4 h-4 text-muted-foreground" />}
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-4">
            {data?.summary && (
              <div className="rounded-lg bg-muted/50 p-4 border border-border">
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Summary</p>
                <div className="text-sm leading-relaxed">{renderMarkdown(data.summary)}</div>
              </div>
            )}

            <div className="space-y-3">
              {painPoints.map((pp, i) => (
                <div key={i} className="rounded-lg border border-border p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold">{pp?.title ?? 'Untitled'}</h4>
                    <Badge className={`text-xs border-0 ${getSeverityColor(pp?.severity ?? '')}`}>
                      {pp?.severity ?? 'Unknown'}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground leading-relaxed">{renderMarkdown(pp?.description ?? '')}</div>
                  {pp?.evidence && (
                    <div className="mt-2 pl-3 border-l-2 border-[hsl(36,60%,31%)]/40">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Evidence</p>
                      <p className="text-xs leading-relaxed text-muted-foreground">{pp.evidence}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

function CompetitorIntelSection({ data }: { data: IntelligenceReport['competitor_intel'] }) {
  const [isOpen, setIsOpen] = useState(true)
  if (!data) return null

  const tools = Array.isArray(data?.current_tools) ? data.current_tools : []
  const opportunities = Array.isArray(data?.positioning_opportunities) ? data.positioning_opportunities : []
  const integrations = Array.isArray(data?.integration_needs) ? data.integration_needs : []

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
        <CollapsibleTrigger className="w-full">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[hsl(36,60%,31%)]/15 flex items-center justify-center">
                <HiOutlineShieldCheck className="w-5 h-5 text-[hsl(36,60%,31%)]" />
              </div>
              <div className="text-left">
                <CardTitle className="text-base font-serif tracking-wide">Competitor Intelligence</CardTitle>
                <CardDescription className="text-xs">{tools.length} current tool{tools.length !== 1 ? 's' : ''} identified</CardDescription>
              </div>
            </div>
            {isOpen ? <HiChevronUp className="w-4 h-4 text-muted-foreground" /> : <HiChevronDown className="w-4 h-4 text-muted-foreground" />}
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-5">
            {tools.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Current Tools</p>
                <div className="rounded-lg border border-border overflow-hidden">
                  <div className="grid grid-cols-3 bg-muted/70 px-4 py-2">
                    <span className="text-xs font-semibold uppercase tracking-wider">Tool</span>
                    <span className="text-xs font-semibold uppercase tracking-wider">Category</span>
                    <span className="text-xs font-semibold uppercase tracking-wider">Weaknesses</span>
                  </div>
                  {tools.map((tool, i) => (
                    <div key={i} className={`grid grid-cols-3 px-4 py-3 border-t border-border ${i % 2 === 1 ? 'bg-muted/20' : ''}`}>
                      <span className="text-sm font-medium">{tool?.tool_name ?? 'N/A'}</span>
                      <span className="text-sm text-muted-foreground">{tool?.category ?? 'N/A'}</span>
                      <span className="text-xs text-muted-foreground leading-relaxed">{tool?.weaknesses ?? 'N/A'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {opportunities.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Positioning Opportunities</p>
                <ul className="space-y-2">
                  {opportunities.map((opp, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <FiTrendingUp className="w-3 h-3 mt-1 flex-shrink-0 text-[hsl(36,60%,31%)]" />
                      <span className="leading-relaxed">{opp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data?.switching_signals && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Switching Signals</p>
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="text-sm leading-relaxed">{renderMarkdown(data.switching_signals)}</div>
                </div>
              </div>
            )}

            {integrations.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Integration Needs</p>
                <div className="flex flex-wrap gap-2">
                  {integrations.map((need, i) => (
                    <Badge key={i} variant="outline" className="text-xs border-[hsl(36,60%,31%)]/40 text-foreground">{need}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

function DecisionMakersSection({ data }: { data: IntelligenceReport['decision_makers'] }) {
  const [isOpen, setIsOpen] = useState(true)
  if (!data) return null

  const makers = Array.isArray(data?.decision_makers) ? data.decision_makers : []

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
        <CollapsibleTrigger className="w-full">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[hsl(36,60%,31%)]/15 flex items-center justify-center">
                <HiOutlineUsers className="w-5 h-5 text-[hsl(36,60%,31%)]" />
              </div>
              <div className="text-left">
                <CardTitle className="text-base font-serif tracking-wide">Decision Makers</CardTitle>
                <CardDescription className="text-xs">{makers.length} key stakeholder{makers.length !== 1 ? 's' : ''} profiled</CardDescription>
              </div>
            </div>
            {isOpen ? <HiChevronUp className="w-4 h-4 text-muted-foreground" /> : <HiChevronDown className="w-4 h-4 text-muted-foreground" />}
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 gap-4">
              {makers.map((dm, i) => (
                <div key={i} className="rounded-lg border border-border p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[hsl(36,60%,31%)]/20 flex items-center justify-center flex-shrink-0">
                      <FiUser className="w-5 h-5 text-[hsl(36,60%,31%)]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">{dm?.name ?? 'Unknown'}</h4>
                      <p className="text-xs text-muted-foreground">{dm?.title ?? ''}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Background</p>
                      <p className="text-xs leading-relaxed">{dm?.background ?? ''}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Priorities</p>
                      <p className="text-xs leading-relaxed">{dm?.priorities ?? ''}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Approach Strategy</p>
                      <p className="text-xs leading-relaxed">{dm?.approach_strategy ?? ''}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {data?.org_structure && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Organization Structure</p>
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="text-sm leading-relaxed">{renderMarkdown(data.org_structure)}</div>
                </div>
              </div>
            )}

            {data?.budget_authority && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Budget Authority</p>
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="text-sm leading-relaxed">{renderMarkdown(data.budget_authority)}</div>
                </div>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

function PitchScriptSection({ data, onCopy }: { data: IntelligenceReport['pitch']; onCopy: (text: string, label: string) => void }) {
  const [isOpen, setIsOpen] = useState(true)
  if (!data) return null

  const valueProps = Array.isArray(data?.value_propositions) ? data.value_propositions : []
  const objections = Array.isArray(data?.objection_handling) ? data.objection_handling : []

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
        <CollapsibleTrigger className="w-full">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[hsl(36,60%,31%)]/15 flex items-center justify-center">
                <HiOutlinePresentationChartBar className="w-5 h-5 text-[hsl(36,60%,31%)]" />
              </div>
              <div className="text-left">
                <CardTitle className="text-base font-serif tracking-wide">Pitch Strategy</CardTitle>
                <CardDescription className="text-xs">Personalized sales approach</CardDescription>
              </div>
            </div>
            {isOpen ? <HiChevronUp className="w-4 h-4 text-muted-foreground" /> : <HiChevronDown className="w-4 h-4 text-muted-foreground" />}
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-5">
            {data?.opening_hook && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Opening Hook</p>
                <div className="rounded-lg border border-[hsl(36,60%,31%)]/30 bg-[hsl(36,60%,31%)]/5 p-4">
                  <p className="text-sm leading-relaxed italic">{data.opening_hook}</p>
                </div>
              </div>
            )}

            {valueProps.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Value Propositions</p>
                <div className="space-y-3">
                  {valueProps.map((vp, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[hsl(36,60%,31%)]/15 flex items-center justify-center mt-0.5">
                        <span className="text-xs font-semibold text-[hsl(36,60%,31%)]">{i + 1}</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm leading-relaxed">{vp?.proposition ?? ''}</p>
                        {vp?.mapped_pain_point && (
                          <Badge variant="outline" className="mt-1.5 text-xs border-[hsl(36,60%,31%)]/40 text-muted-foreground">
                            <FiTarget className="w-3 h-3 mr-1" />
                            {vp.mapped_pain_point}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data?.competitor_positioning && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Competitive Positioning</p>
                <div className="text-sm leading-relaxed">{renderMarkdown(data.competitor_positioning)}</div>
              </div>
            )}

            {data?.roi_projection && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">ROI Projection</p>
                <div className="rounded-lg border-2 border-[hsl(36,60%,31%)]/40 bg-[hsl(36,60%,31%)]/10 p-4">
                  <div className="flex items-start gap-2">
                    <FiTrendingUp className="w-5 h-5 text-[hsl(36,60%,31%)] flex-shrink-0 mt-0.5" />
                    <div className="text-sm leading-relaxed">{renderMarkdown(data.roi_projection)}</div>
                  </div>
                </div>
              </div>
            )}

            {objections.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Objection Handling</p>
                <div className="space-y-3">
                  {objections.map((obj, i) => (
                    <div key={i} className="rounded-lg border border-border overflow-hidden">
                      <div className="bg-muted/50 px-4 py-2.5">
                        <p className="text-sm font-medium flex items-center gap-2">
                          <FiAlertCircle className="w-3.5 h-3.5 text-[hsl(27,61%,35%)] flex-shrink-0" />
                          <span>{obj?.objection ?? ''}</span>
                        </p>
                      </div>
                      <div className="px-4 py-3">
                        <div className="text-sm text-muted-foreground flex items-start gap-2">
                          <FiCheckCircle className="w-3.5 h-3.5 text-[hsl(36,60%,31%)] flex-shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{obj?.response ?? ''}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data?.call_to_action && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Call to Action</p>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-sm leading-relaxed font-medium">{data.call_to_action}</p>
                </div>
              </div>
            )}

            {data?.email_template && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Email Template</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-muted-foreground hover:text-foreground"
                    onClick={(e) => {
                      e.stopPropagation()
                      onCopy(data?.email_template ?? '', 'Email template')
                    }}
                  >
                    <HiOutlineClipboard className="w-3.5 h-3.5 mr-1" />
                    Copy
                  </Button>
                </div>
                <div className="rounded-lg border border-border bg-muted/30 p-4">
                  <pre className="text-xs whitespace-pre-wrap font-sans leading-relaxed">{data.email_template}</pre>
                </div>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

function ReportHistoryScreen({ reports, onViewReport, onDeleteReport }: { reports: SavedReport[]; onViewReport: (report: SavedReport) => void; onDeleteReport: (id: string) => void }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const filteredReports = reports.filter((r) => {
    const query = searchQuery.toLowerCase()
    return (r?.company_name ?? '').toLowerCase().includes(query) || (r?.industry ?? '').toLowerCase().includes(query)
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-semibold tracking-wide mb-1">Report History</h2>
        <p className="text-sm text-muted-foreground">Browse and manage your past research reports</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by company or industry..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-card border-border"
          />
        </div>
        <Badge variant="secondary" className="text-xs">{reports.length} report{reports.length !== 1 ? 's' : ''}</Badge>
      </div>

      {filteredReports.length === 0 ? (
        <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
          <CardContent className="p-12 text-center">
            <HiOutlineClock className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-serif text-lg font-semibold mb-2">
              {reports.length === 0 ? 'No reports generated yet' : 'No matching reports'}
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              {reports.length === 0 ? 'Start by researching a prospect on the Dashboard to build your intelligence library.' : 'Try adjusting your search query.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredReports.map((report) => (
            <Card key={report.id} className="border-[hsl(20,18%,16%)] bg-card shadow-lg hover:border-[hsl(36,60%,31%)]/30 transition-colors cursor-pointer" onClick={() => onViewReport(report)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[hsl(36,60%,31%)]/15 flex items-center justify-center flex-shrink-0">
                    <HiOutlineBuildingOffice2 className="w-5 h-5 text-[hsl(36,60%,31%)]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold truncate">{report?.company_name ?? 'Unknown'}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      {report?.industry && <Badge variant="secondary" className="text-xs">{report.industry}</Badge>}
                      <span className="text-xs text-muted-foreground">{report?.date ? new Date(report.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Dialog open={deleteTarget === report.id} onOpenChange={(open) => setDeleteTarget(open ? report.id : null)}>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={(e) => e.stopPropagation()}>
                        <HiOutlineTrash className="w-4 h-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete Report</DialogTitle>
                        <DialogDescription>Are you sure you want to delete the report for {report?.company_name ?? 'this company'}? This action cannot be undone.</DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <DialogClose asChild>
                          <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button variant="destructive" onClick={(e) => { e.stopPropagation(); onDeleteReport(report.id); setDeleteTarget(null) }}>Delete</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <HiOutlineChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function SettingsScreen({ settings, onSaveSettings }: { settings: AppSettings; onSaveSettings: (s: AppSettings) => void }) {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    onSaveSettings(localSettings)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-semibold tracking-wide mb-1">Settings</h2>
        <p className="text-sm text-muted-foreground">Configure your ATS Sales Intelligence Hub preferences</p>
      </div>

      <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
        <CardHeader>
          <CardTitle className="text-base font-serif tracking-wide">ATS Product Information</CardTitle>
          <CardDescription className="text-xs">This information will be automatically included in every pitch generation to personalize recommendations.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Your ATS Product Details</Label>
            <Textarea
              value={localSettings.atsProductInfo}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, atsProductInfo: e.target.value }))}
              placeholder="Describe your ATS product, key features, differentiators, target market, pricing model, and competitive advantages..."
              rows={6}
              className="bg-card border-border"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
        <CardHeader>
          <CardTitle className="text-base font-serif tracking-wide">Default Preferences</CardTitle>
          <CardDescription className="text-xs">Set default values for your research workflow.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Default Industry</Label>
            <Select value={localSettings.defaultIndustry || 'none'} onValueChange={(val) => setLocalSettings(prev => ({ ...prev, defaultIndustry: val === 'none' ? '' : val }))}>
              <SelectTrigger className="bg-card border-border">
                <SelectValue placeholder="Select default industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No default</SelectItem>
                {INDUSTRIES.map((ind) => (
                  <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="text-sm text-[hsl(36,60%,31%)] flex items-center gap-1">
            <HiOutlineCheck className="w-4 h-4" />
            Settings saved
          </span>
        )}
        <Button onClick={handleSave} className="bg-[hsl(36,60%,31%)] text-white hover:bg-[hsl(36,60%,36%)]">
          Save Settings
        </Button>
      </div>
    </div>
  )
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function Page() {
  const [activeScreen, setActiveScreen] = useState('dashboard')
  const [companyName, setCompanyName] = useState('')
  const [companyUrl, setCompanyUrl] = useState('')
  const [industry, setIndustry] = useState('')
  const [atsStrengths, setAtsStrengths] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0])
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<IntelligenceReport | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [showSampleData, setShowSampleData] = useState(false)
  const [reports, setReports] = useState<SavedReport[]>([])
  const [settings, setSettings] = useState<AppSettings>({ atsProductInfo: '', defaultIndustry: '' })
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null)
  const loadingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    try {
      const savedReports = localStorage.getItem('ats_intel_reports')
      if (savedReports) {
        const parsed = JSON.parse(savedReports)
        if (Array.isArray(parsed)) setReports(parsed)
      }
    } catch { /* ignore */ }
    try {
      const savedSettings = localStorage.getItem('ats_intel_settings')
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings)
        if (parsed && typeof parsed === 'object') setSettings(parsed as AppSettings)
      }
    } catch { /* ignore */ }
  }, [])

  const saveReports = useCallback((newReports: SavedReport[]) => {
    setReports(newReports)
    try {
      localStorage.setItem('ats_intel_reports', JSON.stringify(newReports))
    } catch { /* ignore */ }
  }, [])

  const handleSaveSettings = useCallback((newSettings: AppSettings) => {
    setSettings(newSettings)
    try {
      localStorage.setItem('ats_intel_settings', JSON.stringify(newSettings))
    } catch { /* ignore */ }
  }, [])

  const handleCopy = useCallback(async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopyFeedback(label)
      setTimeout(() => setCopyFeedback(null), 2000)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    return () => {
      if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current)
    }
  }, [])

  const handleGenerateReport = useCallback(async () => {
    if (!companyName.trim()) return

    setLoading(true)
    setError(null)
    setReport(null)
    setShowSampleData(false)
    setLoadingProgress(0)
    setLoadingMessage(LOADING_MESSAGES[0])
    setActiveAgentId(MANAGER_AGENT_ID)

    let msgIndex = 0
    loadingIntervalRef.current = setInterval(() => {
      msgIndex = (msgIndex + 1) % LOADING_MESSAGES.length
      setLoadingMessage(LOADING_MESSAGES[msgIndex])
      setLoadingProgress((prev) => Math.min(prev + 12, 90))
    }, 3500)

    const parts: string[] = [
      `Research the company "${companyName.trim()}" and generate a complete sales intelligence report.`
    ]
    if (companyUrl.trim()) parts.push(`Company URL: ${companyUrl.trim()}`)
    if (industry && industry !== 'none') parts.push(`Industry: ${industry}`)
    if (atsStrengths.trim()) parts.push(`Our ATS product strengths and context: ${atsStrengths.trim()}`)
    if (settings.atsProductInfo.trim()) parts.push(`Additional ATS product information: ${settings.atsProductInfo.trim()}`)

    const message = parts.join('\n')

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID)

      if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current)
      setLoadingProgress(100)

      if (result?.success) {
        const parsed = parseAgentResponse(result)
        if (parsed) {
          setReport(parsed)

          const savedReport: SavedReport = {
            id: generateId(),
            company_name: parsed?.company_overview?.company_name ?? companyName.trim(),
            industry: parsed?.company_overview?.industry ?? industry ?? '',
            date: new Date().toISOString(),
            data: parsed,
          }
          setReports(prev => {
            const updated = [savedReport, ...prev]
            try {
              localStorage.setItem('ats_intel_reports', JSON.stringify(updated))
            } catch { /* ignore */ }
            return updated
          })
        } else {
          setError('Could not parse the intelligence report. The agent response was in an unexpected format. Please try again.')
        }
      } else {
        setError(result?.error ?? 'Failed to generate report. Please try again.')
      }
    } catch (err) {
      if (loadingIntervalRef.current) clearInterval(loadingIntervalRef.current)
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    }

    setLoading(false)
    setActiveAgentId(null)
  }, [companyName, companyUrl, industry, atsStrengths, settings])

  const handleNewResearch = useCallback(() => {
    setReport(null)
    setError(null)
    setCompanyName('')
    setCompanyUrl('')
    setIndustry('')
    setAtsStrengths('')
    setShowSampleData(false)
  }, [])

  const handleExport = useCallback(() => {
    window.print()
  }, [])

  const handleViewReport = useCallback((savedReport: SavedReport) => {
    setReport(savedReport.data)
    setCompanyName(savedReport?.company_name ?? '')
    setShowSampleData(false)
    setActiveScreen('dashboard')
  }, [])

  const handleDeleteReport = useCallback((id: string) => {
    setReports(prev => {
      const updated = prev.filter((r) => r.id !== id)
      try {
        localStorage.setItem('ats_intel_reports', JSON.stringify(updated))
      } catch { /* ignore */ }
      return updated
    })
  }, [])

  const displayedReport = showSampleData ? SAMPLE_DATA : report

  return (
    <InlineErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        <SidebarNav activeScreen={activeScreen} onNavigate={setActiveScreen} />

        <div className="ml-[260px] min-h-screen">
          <header className="sticky top-0 z-30 h-14 border-b border-border bg-background/95 backdrop-blur-sm flex items-center justify-between px-6">
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-sm font-semibold tracking-wide">
                {activeScreen === 'dashboard' && 'Research Dashboard'}
                {activeScreen === 'history' && 'Report History'}
                {activeScreen === 'settings' && 'Settings'}
              </h2>
              {activeAgentId && (
                <Badge variant="outline" className="text-xs border-[hsl(36,60%,31%)]/40 text-[hsl(36,60%,31%)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[hsl(36,60%,31%)] mr-1.5 animate-pulse" />
                  Agent Active
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>
          </header>

          {copyFeedback && (
            <div className="fixed top-4 right-4 z-50 bg-[hsl(36,60%,31%)] text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm">
              <HiOutlineCheck className="w-4 h-4" />
              {copyFeedback} copied
            </div>
          )}

          <ScrollArea className="h-[calc(100vh-3.5rem)]">
            <main className="p-6 max-w-5xl mx-auto pb-12">
              {activeScreen === 'dashboard' && (
                <div className="space-y-6">
                  {!displayedReport && !loading && (
                    <div className="space-y-6">
                      <div className="text-center py-8">
                        <div className="w-16 h-16 rounded-2xl bg-[hsl(36,60%,31%)]/15 flex items-center justify-center mx-auto mb-4">
                          <HiOutlineSparkles className="w-8 h-8 text-[hsl(36,60%,31%)]" />
                        </div>
                        <h2 className="text-2xl font-serif font-semibold tracking-wide mb-2">Sales Intelligence Research</h2>
                        <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
                          Enter a company to begin your sales intelligence research. Our AI coordinator will analyze the company across five dimensions: overview, pain points, competitive landscape, decision makers, and pitch strategy.
                        </p>
                      </div>

                      <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
                        <CardContent className="p-6 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Company Name *</Label>
                              <Input
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                placeholder="e.g. Acme Corp"
                                className="bg-card border-border"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Company URL (optional)</Label>
                              <Input
                                value={companyUrl}
                                onChange={(e) => setCompanyUrl(e.target.value)}
                                placeholder="e.g. https://acmecorp.com"
                                className="bg-card border-border"
                              />
                            </div>
                          </div>

                          <div>
                            <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Industry (optional)</Label>
                            <Select value={industry || 'none'} onValueChange={(val) => setIndustry(val === 'none' ? '' : val)}>
                              <SelectTrigger className="bg-card border-border">
                                <SelectValue placeholder="Select industry" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">Not specified</SelectItem>
                                {INDUSTRIES.map((ind) => (
                                  <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Your ATS Strengths (optional)</Label>
                            <Textarea
                              value={atsStrengths}
                              onChange={(e) => setAtsStrengths(e.target.value)}
                              placeholder="Describe your ATS product strengths for personalized pitch generation..."
                              rows={3}
                              className="bg-card border-border"
                            />
                          </div>

                          {error && (
                            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 flex items-start gap-3">
                              <HiOutlineExclamationTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                              <div className="flex-1">
                                <p className="text-sm font-medium text-destructive">Report Generation Failed</p>
                                <p className="text-xs text-muted-foreground mt-1">{error}</p>
                              </div>
                              <Button variant="outline" size="sm" className="flex-shrink-0 text-xs" onClick={handleGenerateReport}>
                                <HiOutlineArrowPath className="w-3 h-3 mr-1" />
                                Retry
                              </Button>
                            </div>
                          )}

                          <Button
                            onClick={handleGenerateReport}
                            disabled={!companyName.trim() || loading}
                            className="w-full bg-[hsl(36,60%,31%)] text-white hover:bg-[hsl(36,60%,36%)] h-11 font-medium"
                          >
                            <HiOutlineMagnifyingGlass className="w-4 h-4 mr-2" />
                            Generate Intelligence Report
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {loading && (
                    <LoadingState progress={loadingProgress} message={loadingMessage} />
                  )}

                  {displayedReport && !loading && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                          <h2 className="text-2xl font-serif font-semibold tracking-wide">
                            {displayedReport?.company_overview?.company_name ?? companyName ?? 'Intelligence Report'}
                          </h2>
                          <div className="flex items-center gap-2 mt-1">
                            {displayedReport?.company_overview?.industry && (
                              <Badge variant="secondary" className="text-xs">{displayedReport.company_overview.industry}</Badge>
                            )}
                            {showSampleData && (
                              <Badge variant="outline" className="text-xs border-[hsl(36,60%,31%)]/40 text-[hsl(36,60%,31%)]">Sample Data</Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" className="text-xs" onClick={handleExport}>
                            <HiOutlinePrinter className="w-3.5 h-3.5 mr-1" />
                            Export PDF
                          </Button>
                          <Button variant="outline" size="sm" className="text-xs" onClick={handleNewResearch}>
                            <HiOutlineArrowPath className="w-3.5 h-3.5 mr-1" />
                            New Research
                          </Button>
                        </div>
                      </div>

                      {error && !loading && (
                        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 flex items-start gap-3">
                          <HiOutlineExclamationTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-destructive">Error</p>
                            <p className="text-xs text-muted-foreground mt-1">{error}</p>
                          </div>
                        </div>
                      )}

                      <Tabs defaultValue="overview" className="w-full">
                        <TabsList className="w-full bg-muted/50 border border-border h-auto p-1 flex flex-wrap">
                          <TabsTrigger value="overview" className="flex-1 min-w-0 text-xs gap-1.5 data-[state=active]:bg-card data-[state=active]:text-foreground">
                            <HiOutlineBuildingOffice2 className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="hidden sm:inline">Overview</span>
                          </TabsTrigger>
                          <TabsTrigger value="painpoints" className="flex-1 min-w-0 text-xs gap-1.5 data-[state=active]:bg-card data-[state=active]:text-foreground">
                            <FiTarget className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="hidden sm:inline">Pain Points</span>
                          </TabsTrigger>
                          <TabsTrigger value="competitors" className="flex-1 min-w-0 text-xs gap-1.5 data-[state=active]:bg-card data-[state=active]:text-foreground">
                            <HiOutlineShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="hidden sm:inline">Competitors</span>
                          </TabsTrigger>
                          <TabsTrigger value="decisionmakers" className="flex-1 min-w-0 text-xs gap-1.5 data-[state=active]:bg-card data-[state=active]:text-foreground">
                            <HiOutlineUsers className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="hidden sm:inline">Decision Makers</span>
                          </TabsTrigger>
                          <TabsTrigger value="pitch" className="flex-1 min-w-0 text-xs gap-1.5 data-[state=active]:bg-card data-[state=active]:text-foreground">
                            <HiOutlinePresentationChartBar className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="hidden sm:inline">Pitch</span>
                          </TabsTrigger>
                        </TabsList>

                        <TabsContent value="overview" className="mt-4">
                          <CompanyOverviewSection data={displayedReport?.company_overview} />
                        </TabsContent>
                        <TabsContent value="painpoints" className="mt-4">
                          <PainPointsSection data={displayedReport?.pain_points} />
                        </TabsContent>
                        <TabsContent value="competitors" className="mt-4">
                          <CompetitorIntelSection data={displayedReport?.competitor_intel} />
                        </TabsContent>
                        <TabsContent value="decisionmakers" className="mt-4">
                          <DecisionMakersSection data={displayedReport?.decision_makers} />
                        </TabsContent>
                        <TabsContent value="pitch" className="mt-4">
                          <PitchScriptSection data={displayedReport?.pitch} onCopy={handleCopy} />
                        </TabsContent>
                      </Tabs>

                      <Card className="border-[hsl(20,18%,16%)] bg-card shadow-lg">
                        <CardContent className="p-4">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Intelligence Agents</p>
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                            {[
                              { name: 'Coordinator', desc: 'Manager' },
                              { name: 'Company Research', desc: 'Sub-Agent' },
                              { name: 'Pain Point Analyst', desc: 'Sub-Agent' },
                              { name: 'Competitor Intel', desc: 'Sub-Agent' },
                              { name: 'Decision Maker', desc: 'Sub-Agent' },
                              { name: 'Pitch Strategist', desc: 'Sub-Agent' },
                            ].map((agent, i) => (
                              <div key={i} className="rounded-lg bg-muted/50 p-2 text-center">
                                <div className={`w-2 h-2 rounded-full mx-auto mb-1 ${activeAgentId ? 'bg-[hsl(36,60%,31%)] animate-pulse' : 'bg-muted-foreground/30'}`} />
                                <p className="text-xs font-medium truncate">{agent.name}</p>
                                <p className="text-xs text-muted-foreground">{agent.desc}</p>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              )}

              {activeScreen === 'history' && (
                <ReportHistoryScreen
                  reports={reports}
                  onViewReport={handleViewReport}
                  onDeleteReport={handleDeleteReport}
                />
              )}

              {activeScreen === 'settings' && (
                <SettingsScreen
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                />
              )}
            </main>
          </ScrollArea>
        </div>
      </div>
    </InlineErrorBoundary>
  )
}
