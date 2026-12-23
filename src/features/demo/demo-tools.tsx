import { useId, useState } from 'react'
import { getMockConfig, setMockConfig, type NetworkSpeed } from '@/mocks/config'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from '@/shared/ui/alert-dialog'
import { Button } from '@/shared/ui/button'
import { DialogClose, ModalContent } from '@/shared/ui/dialog'
import { SelectField, type SelectOption } from '@/shared/ui/form'
import { Label } from '@/shared/ui/label'
import { Separator } from '@/shared/ui/separator'
import { Switch } from '@/shared/ui/switch'

const STORAGE_PREFIX = 'veloura:'

const SPEEDS: readonly SelectOption[] = [
  { value: 'realistic', label: 'Realistic (≈ 250–600 ms)' },
  { value: 'slow', label: 'Slow (≈ 2–3 s)' },
  { value: 'instant', label: 'Instant' },
]

/** Clears everything the demo stores in this browser (cart, wishlist, session, orders, mock config). */
function resetDemoData(): void {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    Object.keys(storage)
      .filter((key) => key.startsWith(STORAGE_PREFIX))
      .forEach((key) => storage.removeItem(key))
  }
  window.location.assign('/')
}

export function DemoTools() {
  const [config, setConfig] = useState(getMockConfig)
  const update = (patch: Partial<typeof config>) => setConfig(setMockConfig(patch))
  const failId = useId()

  return (
    <ModalContent title="Demo tools" description="Controls for the in-browser mock API. They only affect this browser.">
      <div className="space-y-6">
        <SelectField label="Network speed" value={config.speed} options={SPEEDS} onValueChange={(value) => update({ speed: value as NetworkSpeed })} />
        <div className="flex items-start justify-between gap-6">
          <div>
            <Label htmlFor={failId} className="cursor-pointer text-[0.875rem]">Simulate API failures</Label>
            <p className="mt-1 text-[0.75rem] text-stone">Every request returns a 500 so you can see the error states. Turn it off and retry to recover.</p>
          </div>
          <Switch id={failId} checked={config.failRequests} onCheckedChange={(checked) => update({ failRequests: checked })} className="mt-0.5" />
        </div>
        <Separator />
        <div>
          <p className="mb-3 text-[0.8125rem] text-stone">Reset clears your bag, wishlist, session, demo orders and these settings.</p>
          <div className="flex gap-3">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline">Reset demo data</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogTitle>Reset demo data?</AlertDialogTitle>
                <AlertDialogDescription>This empties your bag and wishlist, signs you out and removes demo orders and these settings from this browser. It cannot be undone.</AlertDialogDescription>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep my data</AlertDialogCancel>
                  <AlertDialogAction onClick={resetDemoData}>Reset everything</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <DialogClose asChild>
              <Button variant="ghost">Done</Button>
            </DialogClose>
          </div>
        </div>
      </div>
    </ModalContent>
  )
}
