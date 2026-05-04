import { PreflightDemo } from '@/components/preflight-demo'

export default function PreflightPage() {
  return (
    <main className="space-y-6">
      <section className="rounded-lg border border-line bg-white p-6">
        <h1 className="text-2xl font-semibold text-ink">Ready to launch?</h1>
        <p className="mt-1 text-sm text-gray-500">
          Let&apos;s make sure your fee split is right before you go live.
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-600">
          LaunchProof checks your fee configuration before you reach Bags.
          Catching a misconfigured split now is easier than fixing it after
          trading starts.
        </p>
      </section>
      <PreflightDemo />
    </main>
  )
}
