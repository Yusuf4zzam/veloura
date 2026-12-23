import { Button } from '@/shared/ui/button'
import { Dialog, DialogTrigger, ModalContent } from '@/shared/ui/dialog'
import type { SizeGuideKind } from '../types'

const CLOTHING_ROWS = [
  ['XS', '82–85', '62–65', '88–91'],
  ['S', '86–89', '66–69', '92–95'],
  ['M', '90–93', '70–73', '96–99'],
  ['L', '94–98', '74–78', '100–104'],
  ['XL', '99–104', '79–84', '105–110'],
]

const FOOTWEAR_ROWS = [
  ['37', '4', '6.5', '23.5'],
  ['38', '5', '7.5', '24.1'],
  ['39', '6', '8.5', '24.8'],
  ['40', '7', '9.5', '25.4'],
  ['41', '8', '10.5', '26.0'],
]

function Table({ head, rows, caption }: { head: string[]; rows: string[][]; caption: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[22rem] border-collapse text-left text-[0.875rem]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-ink">
            {head.map((cell) => (
              <th key={cell} scope="col" className="py-3 pr-4 text-[0.6875rem] font-medium uppercase tracking-[0.14em]">{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-line">
              {row.map((cell, i) => (
                i === 0 ? <th key={cell} scope="row" className="py-3 pr-4 font-medium">{cell}</th> : <td key={`${row[0]}-${i}`} className="py-3 pr-4 text-ink-soft">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function SizeGuideContent({ kind }: { kind: Exclude<SizeGuideKind, 'none'> }) {
  return kind === 'clothing' ? (
    <div className="space-y-6">
      <Table caption="Clothing size chart in centimetres" head={['Size', 'Bust (cm)', 'Waist (cm)', 'Hips (cm)']} rows={CLOTHING_ROWS} />
      <div>
        <h3 className="font-display text-xl">How to measure</h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.875rem] text-ink-soft">
          <li><strong className="font-medium">Bust:</strong> around the fullest part of your chest, keeping the tape level.</li>
          <li><strong className="font-medium">Waist:</strong> around the narrowest part of your natural waist.</li>
          <li><strong className="font-medium">Hips:</strong> around the fullest part of your hips.</li>
          <li>Between sizes? Size up for a relaxed fit or down for a closer one.</li>
        </ul>
      </div>
    </div>
  ) : (
    <div className="space-y-6">
      <Table caption="Footwear size chart" head={['EU', 'UK', 'US', 'Foot length (cm)']} rows={FOOTWEAR_ROWS} />
      <p className="text-[0.875rem] text-ink-soft">Stand on a sheet of paper, mark your longest toe and heel, and measure the distance. If you are between sizes, we recommend sizing up.</p>
    </div>
  )
}

export function SizeGuideModal({ kind }: { kind: Exclude<SizeGuideKind, 'none'> }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" size="sm" className="!h-auto min-h-11 text-[0.75rem] normal-case tracking-normal">Size guide</Button>
      </DialogTrigger>
      <ModalContent title="Size guide" description={kind === 'clothing' ? 'Body measurements in centimetres.' : 'Conversion chart for European sizes.'} size="lg">
        <SizeGuideContent kind={kind} />
      </ModalContent>
    </Dialog>
  )
}
