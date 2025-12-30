import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Plus, Search, Pencil, Trash2, Tag, Stethoscope } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface ServiceItem {
    id: string
    code: string
    name: string
    category: string
    price: number
    status: 'active' | 'inactive'
}

const INITIAL_SERVICES: ServiceItem[] = [
    { id: '1', code: 'W-GEN', name: 'General Ward Bed Charge', category: 'Ward', price: 500, status: 'active' },
    { id: '2', code: 'C-GEN', name: 'General Consultation', category: 'Consultation', price: 500, status: 'active' },
    { id: '3', code: 'C-SPE', name: 'Specialist Consultation', category: 'Consultation', price: 800, status: 'active' },
    { id: '4', code: 'L-CBC', name: 'Complete Blood Count (CBC)', category: 'Lab', price: 350, status: 'active' },
    { id: '5', code: 'L-LFT', name: 'Liver Function Test', category: 'Lab', price: 1200, status: 'active' },
    { id: '6', code: 'R-XRAY', name: 'Chest X-Ray (PA View)', category: 'Radiology', price: 600, status: 'active' },
]

export function ServiceMaster() {
    const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES)
    const [searchTerm, setSearchTerm] = useState('')
    const [isAddOpen, setIsAddOpen] = useState(false)
    const [editingService, setEditingService] = useState<ServiceItem | null>(null)

    // Form State
    const [formData, setFormData] = useState<Partial<ServiceItem>>({
        code: '',
        name: '',
        category: 'Consultation',
        price: 0,
        status: 'active'
    })

    const filteredServices = services.filter(service =>
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.code.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const handleOpenAdd = () => {
        setEditingService(null)
        setFormData({
            code: '',
            name: '',
            category: 'Consultation',
            price: 0,
            status: 'active'
        })
        setIsAddOpen(true)
    }

    const handleEdit = (service: ServiceItem) => {
        setEditingService(service)
        setFormData({ ...service })
        setIsAddOpen(true)
    }

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this service?')) {
            setServices(services.filter(s => s.id !== id))
        }
    }

    const handleSave = () => {
        if (!formData.name || !formData.code || !formData.price) return

        if (editingService) {
            // Update
            setServices(services.map(s => s.id === editingService.id ? { ...s, ...formData } as ServiceItem : s))
        } else {
            // Create
            const newService: ServiceItem = {
                id: Math.random().toString(36).substr(2, 9),
                ...formData as ServiceItem
            }
            setServices([...services, newService])
        }
        setIsAddOpen(false)
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Tag className="h-5 w-5" />
                            Service Master & Price List
                        </CardTitle>
                        <CardDescription>Manage hospital services, test codes, and standard pricing.</CardDescription>
                    </div>
                    <Button onClick={handleOpenAdd}>
                        <Plus className="mr-2 h-4 w-4" /> Add Service
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="mb-4">
                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search services..."
                            className="pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Code</TableHead>
                                <TableHead>Service Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price (₹)</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredServices.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                        No services found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredServices.map((service) => (
                                    <TableRow key={service.id}>
                                        <TableCell className="font-mono text-xs">{service.code}</TableCell>
                                        <TableCell className="font-medium">{service.name}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="bg-slate-50">
                                                {service.category}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>₹{service.price.toFixed(2)}</TableCell>
                                        <TableCell>
                                            <Badge variant={service.status === 'active' ? 'default' : 'secondary'} className={service.status === 'active' ? 'bg-green-100 text-green-800 hover:bg-green-100' : ''}>
                                                {service.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => handleEdit(service)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(service.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>

            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingService ? 'Edit Service' : 'Add New Service'}</DialogTitle>
                        <DialogDescription>
                            Configure the details for this billable item.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="code" className="text-right">Code</Label>
                            <Input
                                id="code"
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                className="col-span-3"
                                placeholder="e.g. C-GEN"
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="col-span-3"
                                placeholder="e.g. General Consultation"
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="category" className="text-right">Category</Label>
                            <Select
                                value={formData.category}
                                onValueChange={(value) => setFormData({ ...formData, category: value })}
                            >
                                <SelectTrigger className="col-span-3">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Consultation">Consultation</SelectItem>
                                    <SelectItem value="Lab">Lab Test</SelectItem>
                                    <SelectItem value="Radiology">Radiology</SelectItem>
                                    <SelectItem value="Ward">Ward Charges</SelectItem>
                                    <SelectItem value="Procedure">Procedure</SelectItem>
                                    <SelectItem value="Pharmacy">Pharmacy</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="price" className="text-right">Price (₹)</Label>
                            <Input
                                id="price"
                                type="number"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                                className="col-span-3"
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="status" className="text-right">Status</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(value: 'active' | 'inactive') => setFormData({ ...formData, status: value })}
                            >
                                <SelectTrigger className="col-span-3">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave}>Save Service</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Card>
    )
}
