import { LegalDocument } from '@/components/legal-document';
import { LEGAL_UPDATED, termsSections } from '@/constants/legal';

export default function TermsScreen() {
  return <LegalDocument title="Terms of Service" updated={LEGAL_UPDATED} sections={termsSections} />;
}
