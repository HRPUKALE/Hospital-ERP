import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Building2 } from 'lucide-react'

export function HospitalSettings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Hospital Information
        </CardTitle>
        <CardDescription>Configure hospital details and settings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="hospitalName">Hospital Name</Label>
          <Input id="hospitalName" defaultValue="City General Hospital" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="address">Address</Label>
          <Textarea id="address" rows={3} defaultValue="123 Main Street, City, State 12345" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input id="phone" type="tel" defaultValue="+1 234 567 8900" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" defaultValue="info@hospital.com" />
          </div>
        </div>



        <div className="space-y-2 pt-4 border-t">
          <h3 className="font-semibold">Legal & Tax Information</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="gstin">GSTIN</Label>
            <Input id="gstin" defaultValue="27AAAAA0000A1Z5" placeholder="GST Identification Number" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pan">PAN Number</Label>
            <Input id="pan" placeholder="Permanent Account Number" />
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t">
          <h3 className="font-semibold">Bank Details (For Invoices)</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bankName">Bank Name</Label>
            <Input id="bankName" placeholder="Bank Name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="accountNumber">Account Number</Label>
            <Input id="accountNumber" placeholder="Account Number" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ifsc">IFSC Code</Label>
            <Input id="ifsc" placeholder="IFSC Code" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="branch">Branch Name</Label>
            <Input id="branch" placeholder="Branch Name" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="totalBeds">Total Beds</Label>
            <Input id="totalBeds" type="number" defaultValue="200" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="icuBeds">ICU Beds</Label>
            <Input id="icuBeds" type="number" defaultValue="20" />
          </div>
        </div>

        <Button>Save Changes</Button>
      </CardContent>
    </Card >
  )
}

