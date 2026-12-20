/* eslint-disable react/prop-types */
import { PageHeader } from '../components/ui';

const SECTIONS = [
  { id: 'getting-started', title: 'Getting started' },
  { id: 'client-guide', title: 'For clients' },
  { id: 'therapist-guide', title: 'For therapists' },
  { id: 'privacy', title: 'Privacy' },
  { id: 'faq', title: 'Common questions' },
  { id: 'contact', title: 'Contact' },
];

function Section({ id, title, children }) {
  return (
    <section id={id} className="card card-pad scroll-mt-20 lg:scroll-mt-8">
      <h2 className="mb-4 font-display text-2xl font-normal tracking-normal">{title}</h2>
      <div className="space-y-4 max-w-prose text-[15px] leading-relaxed text-stone-700 [&_h3]:mb-1 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-stone-900 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:text-stone-800 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

const UserManual = () => {
  return (
    <div className="page">
      <PageHeader title="Help" subtitle="How to use your journal, sessions and messages." />

      <div className="grid gap-6 lg:grid-cols-4">
        <nav className="min-w-0 self-start lg:sticky lg:top-8" aria-label="Help topics">
          <ul className="card flex gap-1 overflow-x-auto p-2 lg:flex-col">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block whitespace-nowrap rounded-lg px-3 py-2 text-sm text-stone-600 hover:bg-stone-100 hover:text-stone-900">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-6 lg:col-span-3">
          <Section id="getting-started" title="Getting started">
            <div>
              <h3>Creating an account</h3>
              <ol>
                <li>On the login page, choose <strong>Create an account</strong>.</li>
                <li>Choose <strong>I want support</strong> (client) or <strong>I&apos;m a therapist</strong>.</li>
                <li>Enter your name, email and a password of at least 8 characters.</li>
                <li>Therapists also provide professional details and a license document for verification.</li>
              </ol>
            </div>
            <div>
              <h3>Staying logged in</h3>
              <p>For your security you&apos;re logged out after an hour, so you may need to log in again.</p>
            </div>
          </Section>

          <Section id="client-guide" title="For clients">
            <div>
              <h3>Emotion journal</h3>
              <ul>
                <li>Go to <strong>Journal</strong>, choose a feeling (or type your own) and set how strong it is, from 1 to 10.</li>
                <li>Add notes and what set it off, if you like. Separate triggers with commas.</li>
                <li>Entries are grouped by day. Search them, or open one to read it in full.</li>
              </ul>
            </div>
            <div>
              <h3>Booking a session</h3>
              <ol>
                <li>Go to <strong>Sessions</strong>, or pick someone from <strong>Therapists</strong> and choose <strong>Book a session</strong>.</li>
                <li>Choose a date and time, and optionally add notes for your therapist.</li>
                <li>Pay securely through Stripe, then choose <strong>Confirm booking</strong>. Your session isn&apos;t booked until you do.</li>
              </ol>
            </div>
            <div>
              <h3>Managing sessions</h3>
              <p>Under <strong>Sessions</strong> you can switch between upcoming and past sessions, reschedule, edit shared notes or delete a session.</p>
            </div>
          </Section>

          <Section id="therapist-guide" title="For therapists">
            <div>
              <h3>Sessions</h3>
              <p>All sessions booked with you appear under <strong>Sessions</strong>. You can reschedule them and edit the notes shared with your client.</p>
            </div>
            <div>
              <h3>Client journals</h3>
              <p><strong>Client journals</strong> lists sessions where a client has shared journal entries with you. You only ever see entries a client chose to share.</p>
            </div>
            <div>
              <h3>Messages</h3>
              <p>Open <strong>Messages</strong> to write to any client who has booked a session with you.</p>
            </div>
          </Section>

          <Section id="privacy" title="Privacy">
            <ul>
              <li>Your journal is private. Therapists can&apos;t see it unless you share a specific entry with one of their sessions.</li>
              <li>Messages can only be exchanged between a client and a therapist who share a session.</li>
            </ul>
          </Section>

          <Section id="faq" title="Common questions">
            <div>
              <h3>How do I change my password?</h3>
              <p>Open your account menu (your name at the bottom of the sidebar, or your initials at the top on a phone) and choose <strong>Change password</strong>.</p>
            </div>
            <div>
              <h3>How do I share a journal entry with my therapist?</h3>
              <p>In your journal, choose <strong>Share</strong> on an entry, then the session it relates to.</p>
            </div>
            <div>
              <h3>When can I message my therapist?</h3>
              <p>As soon as a session is booked. Replies may not come until your appointment.</p>
            </div>
            <div>
              <h3>What if I&apos;m in crisis?</h3>
              <p>Neuro Nest isn&apos;t an emergency service. Call <a href="tel:14416" className="link">Tele-MANAS 14416</a> or your local emergency number.</p>
            </div>
          </Section>

          <Section id="contact" title="Contact">
            <p>Questions about Neuro Nest? Get in touch:</p>
            <ul>
              <li>Email: <strong>support@therapyapp.com</strong></li>
              <li>Phone: <strong>+1 234 567 890</strong></li>
            </ul>
          </Section>
        </div>
      </div>
    </div>
  );
};

export default UserManual;
