import type { FeedbackClient } from '../api/feedbackClient';
import { ContactForm } from './ContactForm';
import { RemoveDataCard } from './RemoveDataCard';

/** The Contact us page's two cards, the form and Remove my data: the one thing the browser hydrates on that page. */
export function ContactSection({ client }: { client?: FeedbackClient }) {
  return (
    <>
      <ContactForm client={client} />
      <RemoveDataCard client={client} />
    </>
  );
}
