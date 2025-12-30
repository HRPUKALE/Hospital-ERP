import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Save, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import { SOAPNotes } from '@/types/medical'

interface SOAPEditorProps {
  initialNotes?: SOAPNotes
  onSave?: (notes: SOAPNotes) => void
  patientId?: string
}

const commonTemplates = {
  fever: {
    subjective: 'Patient presents with fever, body ache, and fatigue for the past 2-3 days.',
    objective: 'Temperature: 38.5°C, Pulse: 90 bpm, BP: 120/80 mmHg. No other significant findings.',
    assessment: 'Acute febrile illness, likely viral in origin.',
    plan: '1. Symptomatic treatment with antipyretics\n2. Adequate hydration\n3. Rest\n4. Review if symptoms persist beyond 5 days',
  },
  cough: {
    subjective: 'Patient complains of persistent cough with expectoration for 1 week.',
    objective: 'Chest clear on auscultation. No wheeze or crepitations.',
    assessment: 'Acute bronchitis, likely viral.',
    plan: '1. Expectorants\n2. Steam inhalation\n3. Avoid cold exposure\n4. Review if symptoms worsen',
  },
  hypertension: {
    subjective: 'Patient with known hypertension, here for routine follow-up.',
    objective: 'BP: 150/95 mmHg, Pulse: 78 bpm, regular. No signs of end-organ damage.',
    assessment: 'Hypertension, uncontrolled.',
    plan: '1. Continue current medication\n2. Lifestyle modifications\n3. Regular BP monitoring\n4. Review in 2 weeks',
  },
  gastro: {
    subjective: 'Patient complains of loose stools (4-5 episodes/day), vomiting, and crampy abdominal pain.',
    objective: 'Mild dehydration signs. Abdomen soft, mild diffuse tenderness. Bowel sounds hyperactive.',
    assessment: 'Acute Gastroenteritis',
    plan: '1. ORS - Sipwise frequently\n2. Tab. Probiotics BD x 5 days\n3. Bland diet (Curd rice, toast)\n4. Review if symptoms persist > 3 days',
  },
  dengue: {
    subjective: 'High grade fever with chills, body ache, severe retro-orbital pain, and nausea for 3 days.',
    objective: 'Temp: 39°C. No active bleeding sites. Tourniquet test negative/positive.',
    assessment: 'Suspected Dengue Fever',
    plan: '1. Strict bed rest\n2. Plenty of fluids (3-4L/day)\n3. Tab. Paracetamol 650mg SOS for fever\n4. Daily CBC review (Platelet count, Hct)\n5. Warning signs explained',
  },
  migraine: {
    subjective: 'Unilateral throbbing headache associated with nausea and photophobia.',
    objective: 'Neuro exam normal. No neck stiffness.',
    assessment: 'Migraine without aura',
    plan: '1. Tab. Naproxen 250mg SOS\n2. Rest in dark quiet room\n3. Identify and avoid triggers',
  },
}

export function SOAPEditor({ initialNotes, onSave }: SOAPEditorProps) {
  const [notes, setNotes] = useState<SOAPNotes>(
    initialNotes || {
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
    }
  )
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (notes.subjective || notes.objective || notes.assessment || notes.plan) {
        handleAutoSave()
      }
    }, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [notes])

  const handleAutoSave = () => {
    // In real app, would save to backend
    console.log('Auto-saving SOAP notes...', notes)
    setLastSaved(new Date())
  }

  const handleTemplateSelect = (templateKey: string) => {
    if (templateKey && commonTemplates[templateKey as keyof typeof commonTemplates]) {
      const template = commonTemplates[templateKey as keyof typeof commonTemplates]
      setNotes({
        subjective: template.subjective,
        objective: template.objective,
        assessment: template.assessment,
        plan: template.plan,
      })
      setSelectedTemplate(templateKey)
      toast.success('Template applied')
    }
  }

  const handleSave = () => {
    if (onSave) {
      onSave(notes)
    }
    setLastSaved(new Date())
    toast.success('SOAP notes saved')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              SOAP Notes
            </CardTitle>
            <CardDescription>Subjective, Objective, Assessment, Plan</CardDescription>
          </div>
          {lastSaved && (
            <div className="text-xs text-muted-foreground">
              Last saved: {lastSaved.toLocaleTimeString()}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Label>Quick Templates:</Label>
          <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select template" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="fever">Fever</SelectItem>
              <SelectItem value="cough">Cough</SelectItem>
              <SelectItem value="hypertension">Hypertension</SelectItem>
              <SelectItem value="gastro">Gastroenteritis</SelectItem>
              <SelectItem value="dengue">Dengue Fever</SelectItem>
              <SelectItem value="migraine">Migraine</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="subjective">
              Subjective (S) <Badge variant="outline" className="ml-2">Patient's complaints</Badge>
            </Label>
            <Textarea
              id="subjective"
              placeholder="Patient's chief complaint, history of present illness, review of systems..."
              value={notes.subjective}
              onChange={(e) => setNotes({ ...notes, subjective: e.target.value })}
              rows={5}
              className="font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="objective">
              Objective (O) <Badge variant="outline" className="ml-2">Clinical findings</Badge>
            </Label>
            <Textarea
              id="objective"
              placeholder="Physical examination findings, vital signs, lab results, imaging findings..."
              value={notes.objective}
              onChange={(e) => setNotes({ ...notes, objective: e.target.value })}
              rows={5}
              className="font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assessment">
              Assessment (A) <Badge variant="outline" className="ml-2">Diagnosis</Badge>
            </Label>
            <Textarea
              id="assessment"
              placeholder="Clinical impression, differential diagnosis, problem list..."
              value={notes.assessment}
              onChange={(e) => setNotes({ ...notes, assessment: e.target.value })}
              rows={4}
              className="font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="plan">
              Plan (P) <Badge variant="outline" className="ml-2">Treatment plan</Badge>
            </Label>
            <Textarea
              id="plan"
              placeholder="Investigations, medications, procedures, follow-up, patient education..."
              value={notes.plan}
              onChange={(e) => setNotes({ ...notes, plan: e.target.value })}
              rows={5}
              className="font-mono text-sm"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-xs text-muted-foreground">
            Auto-saves every 30 seconds • {notes.subjective.length + notes.objective.length + notes.assessment.length + notes.plan.length} characters
          </div>
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save Notes
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
