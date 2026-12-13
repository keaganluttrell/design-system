// The probe app the acceptance test installs into a fresh shadcn app. Every element the test measures has an id.
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

const villas = [
  { value: "t2", label: "Treehouse 2" },
  { value: "t4", label: "Treehouse 4" },
]

export function App() {
  const [pay, setPay] = useState<"idle" | "pending" | "done">("idle")
  const [error, setError] = useState("")
  return (
    <main className="flex flex-col items-start gap-4 p-4">
      <Button id="pay" state={pay} pending="Paying…" done="Paid" onClick={() => setPay("pending")}>
        Pay $1,250
      </Button>
      <button id="pay-done" onClick={() => setPay("done")}>finish</button>
      <Button id="destructive" variant="destructive">Cancel stay</Button>
      <Field id="field" data-invalid={!!error || undefined}>
        <FieldLabel htmlFor="phone" id="label">Phone</FieldLabel>
        <Input id="phone" aria-invalid={!!error || undefined} defaultValue="555-01" />
        <FieldError>{error}</FieldError>
      </Field>
      <button id="fail" onClick={() => setError("Phone needs 10 digits. Add the area code.")}>fail</button>
      <Select items={villas} defaultValue="t4">
        <SelectTrigger id="select" className="w-60"><SelectValue /></SelectTrigger>
        <SelectContent>
          {villas.map((v) => <SelectItem key={v.value} value={v.value}>{v.label}</SelectItem>)}
        </SelectContent>
      </Select>
      {/* Each in its own row: tap areas reach past the visible control, so neighbours need room. */}
      <div className="py-3"><Checkbox id="check" /></div>
      <div className="py-3"><Switch id="switch" /></div>
      <Tabs defaultValue="today">
        <TabsList id="tabs">
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="week">This week</TabsTrigger>
          <TabsTrigger value="sep" id="tab-sep">September</TabsTrigger>
        </TabsList>
      </Tabs>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button id="menu" variant="outline" />}>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem id="menu-item">Move stay</DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Cancel stay</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Popover>
        <PopoverTrigger render={<Button id="pop" variant="outline" />}>Details</PopoverTrigger>
        <PopoverContent id="pop-content">Deposit paid Mar 2.</PopoverContent>
      </Popover>
      <Dialog>
        <DialogTrigger render={<Button id="dialog" variant="outline" />}>Cancel stay…</DialogTrigger>
        <DialogContent id="dialog-content">
          <DialogHeader>
            <DialogTitle>Cancel this stay?</DialogTitle>
            <DialogDescription>The $400 deposit is refunded to the card on file.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Keep stay</DialogClose>
            <Button variant="destructive">Cancel stay</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Table>
        <TableHeader><TableRow><TableHead>Guest</TableHead><TableHead>Balance</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableCell id="cell">Avery Chen</TableCell><TableCell>$850.00</TableCell></TableRow></TableBody>
      </Table>
      <Skeleton id="skeleton" className="h-4 w-40" />
      {/* Off-system classes: the theme must leave these without any CSS. */}
      <div id="forbidden" className="text-sm font-medium shadow-md rounded-md bg-red-500 text-[13px] bg-white duration-300">forbidden</div>
    </main>
  )
}

export default App
