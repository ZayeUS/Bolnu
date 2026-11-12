import { LegalDocument } from '@/components/legal/legal-document';
import { LEGAL_UPDATED, privacySections } from '@/constants/legal';

export default function PrivacyScreen() {
  return <LegalDocument title="Privacy Policy" updated={LEGAL_UPDATED} sections={privacySections} />;
}
