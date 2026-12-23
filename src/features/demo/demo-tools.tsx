import { useState } from 'react'
import { getMockConfig, setMockConfig, type NetworkSpeed } from '@/mocks/config'
import { Button } from '@/shared/ui/button'
import { Checkbox, SelectField } from '@/shared/ui/form'
import { DialogClose, ModalContent } from '@/shared/ui/dialog'

const STORAGE_PREFIX = 'veloura:'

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

  return (
    <ModalContent title="Demo tools" description="Controls for the in-browser mock API. They only affect this browser.">
      <div className="space-y-6">
        <SelectField label="Network speed" value={config.speed} onChange={(event) => update({ speed: event.target.value as NetworkSpeed })}>
          <option value="realistic">Realistic (≈ 250–600 ms)</option>
          <option value="slow">Slow (≈ 2–3 s)</option>
          <option value="instant">Instant</option>
        </SelectField>
        <div>
          <Checkbox
            label="Simulate API failures"
            checked={config.failRequests}
            onChange={(event) => update({ failRequests: event.target.checked })}
          />
          <p className="ml-8 text-[0.75rem] text-stone">Every request returns a 500 so you can see the error states. Turn it off and retry to recover.</p>
        </div>
        <div className="border-t border-line pt-6">
          <p className="mb-3 text-[0.8125rem] text-stone">Reset clears your bag, wishlist, session, demo orders and these settings.</p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={resetDemoData}>Reset demo data</Button>
            <DialogClose asChild>
              <Button variant="ghost">Done</Button>
            </DialogClose>
          </div>
        </div>
      </div>
    </ModalContent>
  )
}
