import { Toaster as Sonner } from 'sonner'

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      closeButton
      visibleToasts={3}
      toastOptions={{
        unstyled: false,
        classNames: {
          toast: '!rounded-none !border !border-ink !bg-ink !text-paper !shadow-xl !font-sans !text-[0.8125rem] !p-4',
          actionButton: '!rounded-none !bg-paper !text-ink !text-[0.6875rem] !font-medium !uppercase !tracking-[0.12em] !h-9 !px-4',
          closeButton: '!rounded-none !border-ink !bg-ink !text-paper',
          description: '!text-sand',
        },
      }}
    />
  )
}
