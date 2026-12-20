/* eslint-disable react/prop-types */
import { emotionFill } from '../utils/emotions';
import Logo from './Logo';
import Nest from './Nest';

const POINTS = [
  ['Keep a private journal', 'Note how you feel, how strongly, and what set it off.'],
  ['Book and message your therapist', 'Sessions and conversations stay in one place.'],
  ['Share only what you choose', 'Therapists see an entry only when you share it.'],
];

const EGGS = ['Calm', 'Happy', 'Anxious', 'Sad', 'Hopeful'].map(emotionFill);

// Split-screen layout shared by the login and register pages.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside className="panel hidden rounded-none lg:block">
        <div className="sticky top-0 flex h-screen flex-col p-12 xl:px-16">
          <Logo light />
          <div className="flex flex-1 flex-col justify-center">
            <Nest eggs={EGGS} className="-ml-4 w-full max-w-[340px] text-brand-300" />
            <h2 className="mt-4 max-w-lg font-display text-4xl font-normal leading-tight tracking-normal text-white xl:text-5xl">
              Somewhere safe for every feeling
            </h2>
            <dl className="mt-8 max-w-md space-y-4">
              {POINTS.map(([term, text]) => (
                <div key={term}>
                  <dt className="font-semibold text-white">{term}</dt>
                  <dd className="text-brand-100">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </aside>

      <div className="flex flex-col lg:justify-center">
        <div className="panel flex items-center justify-between rounded-none px-5 py-4 lg:hidden">
          <Logo light />
          <Nest eggs={EGGS} className="-my-2 w-24 text-brand-300" />
        </div>
        <div className="mx-auto w-full max-w-lg animate-fade-in px-4 py-10 sm:px-8">
          <h1 className="title">{title}</h1>
          {subtitle && <p className="mt-2 text-stone-600">{subtitle}</p>}
          <div className="card mt-7 p-5 sm:p-7">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-stone-600">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
