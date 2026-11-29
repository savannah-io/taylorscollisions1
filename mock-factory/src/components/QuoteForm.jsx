'use client'

/**
 * DEMO FORM — brief Part 4. It has no action, no fetch, no endpoint, no keys.
 * Submitting only swaps in an on-page "This is a mock concept" message.
 * The page's Content-Security-Policy (form-action 'none'; connect-src 'self')
 * also makes the browser refuse to send it anywhere, even if this file changed.
 */
import { useId, useState } from 'react'
import { ArrowRight, Check } from './icons'

const STEPS = ['service', 'details', 'message']

export default function QuoteForm({ businessName, services, title, town }) {
  const id = useId()
  const [step, setStep] = useState('service')
  const [form, setForm] = useState({ service: '', name: '', phone: '', message: '' })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const stepIndex = step === 'done' ? 3 : STEPS.indexOf(step)
  const options = [...services, 'Something else']

  const onSubmit = (e) => {
    e.preventDefault()
    if (step === 'details') return setStep('message')
    if (step === 'message') setStep('done') // nothing is sent — demo only
  }

  return (
    <div className="overflow-hidden rounded-[1.4rem] bg-white shadow-[0_0_0_1px_rgb(var(--p-100)),0_40px_80px_-40px_rgb(var(--p-900)/0.45)]">
      <div className="border-b border-primary-100 bg-gradient-to-br from-primary-50/80 to-white px-6 pb-5 pt-6 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <h3 className="display text-2xl text-ink">{title}</h3>
          <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-accent-on-light ring-1 ring-accent/30">Demo</span>
        </div>
        <p className="mt-1 text-sm text-primary-900/60">{businessName} · {town}</p>
        {step !== 'done' && (
          <div className="mt-5 flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= stepIndex ? 'bg-accent' : 'bg-primary-100'}`} />
            ))}
          </div>
        )}
      </div>

      <div className="min-h-[24rem] px-6 py-7 sm:px-8">
        {step === 'service' && (
          <div key="service" className="rise">
            <p className="label" id={`${id}-svc`}>Step 1 of 3 · What do you need?</p>
            <div role="radiogroup" aria-labelledby={`${id}-svc`} className="mt-3 grid gap-2.5">
              {options.map((o) => (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={form.service === o}
                  className="choice"
                  onClick={() => { setForm((f) => ({ ...f, service: o })); setStep('details') }}
                >
                  <span>{o}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent-on-light" />
                </button>
              ))}
            </div>
          </div>
        )}

        {(step === 'details' || step === 'message') && (
          <form key={step} onSubmit={onSubmit} noValidate={false} className="rise space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-primary-50 px-4 py-3 ring-1 ring-primary-100">
              <span className="text-sm font-semibold text-ink">{form.service}</span>
              <button type="button" onClick={() => setStep('service')} className="rounded text-xs font-bold uppercase tracking-[0.12em] text-accent-on-light hover:underline">Change</button>
            </div>

            {step === 'details' ? (
              <>
                <p className="label !mb-0 pt-1">Step 2 of 3 · Your details</p>
                <div>
                  <label htmlFor={`${id}-name`} className="label">Your name</label>
                  <input id={`${id}-name`} name="name" required autoComplete="name" value={form.name} onChange={set('name')} className="field" placeholder="Jane Doe" />
                </div>
                <div>
                  <label htmlFor={`${id}-phone`} className="label">Phone</label>
                  <input id={`${id}-phone`} name="phone" type="tel" required autoComplete="tel" value={form.phone} onChange={set('phone')} className="field" placeholder="(555) 123-4567" />
                </div>
                <button type="submit" className="btn btn-accent w-full">Next <ArrowRight className="h-4 w-4" /></button>
              </>
            ) : (
              <>
                <p className="label !mb-0 pt-1">Step 3 of 3 · Anything else?</p>
                <div>
                  <label htmlFor={`${id}-msg`} className="label">Message <span className="normal-case tracking-normal text-primary-400">(optional)</span></label>
                  <textarea id={`${id}-msg`} name="message" rows={4} value={form.message} onChange={set('message')} className="field resize-none" placeholder="A few details help us get back to you faster…" />
                </div>
                <button type="submit" className="btn btn-accent w-full">Send request <ArrowRight className="h-4 w-4" /></button>
                <button type="button" onClick={() => setStep('details')} className="block w-full rounded text-center text-xs font-semibold uppercase tracking-[0.12em] text-primary-900/50 hover:text-ink">Back</button>
              </>
            )}
          </form>
        )}

        {step === 'done' && (
          <div key="done" className="rise py-4 text-center" role="status" aria-live="polite" data-demo-message>
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/15 text-accent-on-light ring-1 ring-accent/30">
              <Check className="h-8 w-8" />
            </span>
            <h3 className="display text-3xl text-ink">This is a mock concept</h3>
            <p className="mx-auto mt-3 max-w-sm leading-relaxed text-primary-900/70">
              Nothing was sent. On {businessName}’s real site, this request would go straight to them.
            </p>
            <button
              type="button"
              onClick={() => { setForm({ service: '', name: '', phone: '', message: '' }); setStep('service') }}
              className="mt-6 rounded text-sm font-semibold text-accent-on-light hover:underline"
            >
              Start over
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
