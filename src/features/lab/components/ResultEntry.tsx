import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { getLabTestCatalog, findLabTestByCode } from '@/services/mock/labData'
import { LabResult } from '@/types/medical'
import { CriticalAlert } from '@/components/medical/CriticalAlert'
import { AlertTriangle, CheckCircle, FlaskConical, ArrowLeft, Upload, Printer, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

interface ResultEntryProps {
  orderId: string
  testId: string
  testName: string
  onResultSubmit?: (result: LabResult) => void
  onBack?: () => void
}

export function ResultEntry({ orderId, testId, testName, onResultSubmit, onBack }: ResultEntryProps) {
  const test = findLabTestByCode(testId) || getLabTestCatalog().find(t => t.name === testName)

  const [parameters, setParameters] = useState<{ name: string; value: string; unit: string; normalRange: string }[]>(
    test?.parameters.map(p => ({
      name: p.name,
      value: '',
      unit: p.unit,
      normalRange: p.normalRange || 'N/A'
    })) || []
  )
  const [result, setResult] = useState('')
  const [status, setStatus] = useState<LabResult['status']>('Normal')
  const [isCritical, setIsCritical] = useState(false)
  const [file, setFile] = useState<File | null>(null)

  // New State for Specimen validation
  const [specimenCondition, setSpecimenCondition] = useState('good')
  const [methodology, setMethodology] = useState('auto')
  const [collectedAt, setCollectedAt] = useState('')



  // existing code...

  const handleParameterChange = (index: number, field: string, value: string) => {
    const newParameters = [...parameters]
    if (!newParameters[index]) {
      newParameters[index] = {
        name: test?.parameters[index]?.name || '',
        value: '',
        unit: test?.parameters[index]?.unit || '',
        normalRange: test?.parameters[index]?.normalRange || '',
      }
    }
    newParameters[index] = { ...newParameters[index], [field]: value }
    setParameters(newParameters)

    // Check for critical values
    if (field === 'value' && test?.parameters[index]) {
      const param = test.parameters[index]
      const numValue = parseFloat(value)
      if (!isNaN(numValue)) {
        const rangeParts = param.normalRange.split('-').map(parseFloat)
        const low = rangeParts[0]
        const high = rangeParts[1]
        if (low !== undefined && high !== undefined) {
          if (param.criticalLow && numValue < param.criticalLow) {
            setIsCritical(true)
            setStatus('Critical')
          } else if (param.criticalHigh && numValue > param.criticalHigh) {
            setIsCritical(true)
            setStatus('Critical')
          } else if (numValue < low || numValue > high) {
            setStatus('Abnormal')
            setIsCritical(false)
          } else {
            setStatus('Normal')
            setIsCritical(false)
          }
        }
      }
    }
  }

  const handleSubmit = () => {
    if (parameters.length === 0 && !result) {
      toast.error('Please enter test results')
      return
    }

    const labResult: LabResult = {
      id: `result-${Date.now()}`,
      orderId,
      testId,
      testName,
      parameters: parameters.map((p, idx) => {
        const numValue = parseFloat(p.value)
        const rangeParts = p.normalRange.split('-').map(parseFloat)
        const low = rangeParts[0]
        const high = rangeParts[1]
        let paramStatus: 'Normal' | 'High' | 'Low' | 'Critical' = 'Normal'

        if (!isNaN(numValue) && low !== undefined && high !== undefined) {
          if (test?.parameters[idx]?.criticalLow && numValue < test.parameters[idx].criticalLow!) {
            paramStatus = 'Critical'
          } else if (test?.parameters[idx]?.criticalHigh && numValue > test.parameters[idx].criticalHigh!) {
            paramStatus = 'Critical'
          } else if (numValue < low) {
            paramStatus = 'Low'
          } else if (numValue > high) {
            paramStatus = 'High'
          }
        }

        return {
          name: p.name,
          value: p.value,
          unit: p.unit,
          normalRange: p.normalRange,
          status: paramStatus,
        }
      }),
      result: result || parameters.map(p => `${p.name}: ${p.value} ${p.unit}`).join(', '),
      status,
      reportedBy: 'lab-tech-1', // Would come from auth
      reportedAt: new Date(),
    }

    onResultSubmit?.(labResult)
    toast.success('Result entered successfully')
  }

  if (!test) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Test information not found</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="text-sm text-muted-foreground">Back to Orders</div>
        </div>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5" />
            Enter Test Results: {testName}
          </div>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4 mr-2" />
            Print Label
          </Button>
        </CardTitle>
        <CardDescription>Test Code: {test.code} • Category: {test.category}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isCritical && (
          <CriticalAlert
            title="CRITICAL VALUE DETECTED"
            message="One or more parameters are outside critical range. Please verify and notify the ordering physician immediately."
            type="critical"
            dismissible={false}
          />
        )}

        {/* Section 1: Specimen & Processing Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2 border-b pb-2">
            <FlaskConical className="h-4 w-4" />
            Specimen & Processing
          </h3>
          <div className="grid md:grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border">
            <div className="space-y-2">
              <Label>Specimen Condition</Label>
              <Select value={specimenCondition} onValueChange={setSpecimenCondition}>
                <SelectTrigger>
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="good">Good / Adequate</SelectItem>
                  <SelectItem value="hemolyzed">Hemolyzed (Red/Pink)</SelectItem>
                  <SelectItem value="lipemic">Lipemic (Milky/Turbid)</SelectItem>
                  <SelectItem value="clotted">Clotted</SelectItem>
                  <SelectItem value="insufficient">Insufficient Volume (QNS)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Collected At</Label>
              <Input
                type="datetime-local"
                className="bg-background"
                value={collectedAt}
                onChange={(e) => setCollectedAt(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Testing Methodology</Label>
              <Select value={methodology} onValueChange={setMethodology}>
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Automated Analyzer (Standard)</SelectItem>
                  <SelectItem value="manual">Manual Microscopy</SelectItem>
                  <SelectItem value="dilution">Dilution Protocol</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Performed By</Label>
              <Input value="Kevin Brooks (C.L.S.)" disabled className="bg-muted" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2 border-b pb-2">
            <FileText className="h-4 w-4" />
            Analytical Results
          </h3>
          {/* Dynamic Parameter Management */}
          <div className="flex items-center justify-between py-2">
            <h4 className="text-sm font-medium text-muted-foreground">Parameters</h4>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setParameters([...parameters, { name: 'New Parameter', value: '', unit: 'units', normalRange: 'N/A' }])}
            >
              + Add Parameter
            </Button>
          </div>

          {parameters.length === 0 && (
            <div className="p-8 text-center border-2 border-dashed rounded-lg text-muted-foreground">
              <p>No parameters defined for this test.</p>
              <Button
                variant="link"
                onClick={() => setParameters([{ name: 'Result', value: '', unit: '', normalRange: '' }])}
              >
                Add a generic result field
              </Button>
            </div>
          )}

          {parameters.map((param, index) => (
            <div key={index} className="p-4 border rounded-lg space-y-3 bg-card relative group">
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                onClick={() => {
                  const newParams = [...parameters];
                  newParams.splice(index, 1);
                  setParameters(newParams);
                }}
              >
                <span className="sr-only">Delete</span>
                ×
              </Button>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Parameter Name</Label>
                  <Input
                    value={param.name}
                    onChange={(e) => handleParameterChange(index, 'name', e.target.value)}
                    className="font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Unit</Label>
                  <Input
                    value={param.unit}
                    onChange={(e) => handleParameterChange(index, 'unit', e.target.value)}
                    placeholder="e.g. mg/dL"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 items-end">
                <div className="col-span-2 space-y-1">
                  <Label className="text-xs text-muted-foreground">Measured Value</Label>
                  <Input
                    placeholder="Enter value"
                    value={param.value}
                    onChange={(e) => handleParameterChange(index, 'value', e.target.value)}
                    className="text-lg"
                  />
                </div>

                <div className="flex items-center justify-end pb-2">
                  {/* Verification Logic Indicator */}
                  {(() => {
                    const val = parseFloat(param.value);
                    if (isNaN(val)) return null;

                    // Simple check if numeric range exists
                    const rangeParts = param.normalRange.split('-').map(parseFloat);
                    if (rangeParts.length === 2 && !isNaN(rangeParts[0]) && !isNaN(rangeParts[1])) {
                      if (val < rangeParts[0] || val > rangeParts[1]) {
                        return <Badge variant="destructive" className="animate-pulse">Abnormal</Badge>
                      }
                      return <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">Normal</Badge>
                    }
                    return null;
                  })()}
                </div>
              </div>
            </div>
          ))}
          <div className="space-y-2 pt-4 border-t">
            <Label className="text-muted-foreground">Additional Observations (Optional)</Label>
            <Textarea
              placeholder="Enter any additional findings or comments..."
              className="min-h-[80px] resize-y"
              value={result}
              onChange={(e) => setResult(e.target.value)}
            />
          </div>


          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2 border-b pb-2">
                <Upload className="h-4 w-4" />
                Attachments
              </h3>
              <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-center gap-2 hover:bg-muted/50 transition-colors cursor-pointer group relative">
                <Input
                  type="file"
                  accept=".pdf,image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Upload className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Click to upload report</p>
                  <p className="text-xs text-muted-foreground">PDF or Images up to 5MB</p>
                </div>
                {file && (
                  <Badge variant="secondary" className="mt-2 text-xs">
                    {file.name}
                  </Badge>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2 border-b pb-2">
                <FileText className="h-4 w-4" />
                Internal Notes
              </h3>
              <Textarea
                placeholder="Add private notes for laboratory staff (not visible on patient report)..."
                className="min-h-[100px]"
              />
            </div>
          </div>

          {/* Section 4: Final Verification */}
          <div className="bg-muted/30 p-4 rounded-lg border space-y-4 mt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base">Result Status</Label>
                <p className="text-xs text-muted-foreground">Confirm the validation status of this result</p>
              </div>
              <Select value={status} onValueChange={(value) => setStatus(value as LabResult['status'])}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Normal">Final / Verified</SelectItem>
                  <SelectItem value="Abnormal">Preliminary</SelectItem>
                  <SelectItem value="Critical">Corrected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={onBack}>Cancel</Button>
              <Button onClick={handleSubmit} className="flex-[2]" size="lg">
                <CheckCircle className="mr-2 h-4 w-4" />
                Submit & Release Results
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

