export const LEGAL_CONTACT_EMAIL = 'hello@bolnu.app';
export const LEGAL_UPDATED = 'November 7, 2026';

export type LegalSection = {
  heading: string;
  body: string;
};

export const termsSections: LegalSection[] = [
  {
    heading: 'The agreement',
    body: 'These Terms of Service are the agreement between you and Bolnu for the Bolnu app. By creating an account, you agree to these terms and to the Privacy Policy. If you are setting Bolnu up for a child, you agree as their parent or legal guardian.',
  },
  {
    heading: 'Who Bolnu is for',
    body: 'Bolnu is a language-learning app for young children, used with a parent or guardian. You must be at least 18 years old, or the age of majority where you live, to create an account. You are responsible for the activity on that account.',
  },
  {
    heading: 'Your account',
    body: 'You sign up with an email address and a password. We ask for a display name after the account exists. Keep your password private. Tell us if you believe someone else is using the account. You can stop using Bolnu at any time, and you can ask us to delete the account.',
  },
  {
    heading: 'Acceptable use',
    body: 'Use Bolnu for personal learning. Do not break the law, try to access another person’s account, interfere with the service, or upload anything harmful. We may suspend an account that is used this way.',
  },
  {
    heading: 'The service',
    body: 'Lessons and features can change as Bolnu grows. We may suspend the app for maintenance or stop offering a feature. Bolnu is provided as available, and learning progress is not a guarantee of any particular result.',
  },
  {
    heading: 'Our content',
    body: 'The Bolnu name, the Danfe mascot, lessons, and the app design belong to Bolnu or its licensors. You receive a personal, non-transferable license to use them inside the app. You do not receive ownership of them.',
  },
  {
    heading: 'Liability',
    body: 'To the extent the law allows, Bolnu is not liable for indirect or consequential losses, or for problems caused by your device, your network, or a third-party service we use to run accounts. Nothing in these terms limits liability that cannot legally be limited.',
  },
  {
    heading: 'Changes',
    body: 'If we change these terms in a material way, we will update the date on this page. Continuing to use Bolnu after that date means you accept the updated terms. If you do not agree, stop using the app and ask us to delete the account.',
  },
  {
    heading: 'Contact',
    body: `Questions about these terms can be sent to ${LEGAL_CONTACT_EMAIL}.`,
  },
];

export const privacySections: LegalSection[] = [
  {
    heading: 'What this policy covers',
    body: 'This policy explains what Bolnu collects, why we collect it, and the choices you have. It applies to the Bolnu app and to the account a parent or guardian creates.',
  },
  {
    heading: 'Information we collect',
    body: 'We collect the email address and password you use to create an account, and the display name you give us afterward. The password is handled by Firebase Authentication. Bolnu’s own database stores the Firebase user id, the email address, the display name, the time the account was created, and the time you accepted these terms. If you turn reminders on, we store that choice, the time of day, and the push token for that phone. We do not ask for a phone number, photos, contacts, or precise location.',
  },
  {
    heading: 'How we use it',
    body: 'We use this information to create and protect your account, remember the name to show in the app, send a password-reset email when you ask for one, schedule a practice reminder when you ask for one, and keep the service working. We do not sell personal information. This version of Bolnu does not show third-party advertising.',
  },
  {
    heading: 'Children',
    body: 'Bolnu is made for young children and is meant to be set up by a parent or guardian. We do not knowingly let a child create an account on their own. If you believe a child has given us personal information without a guardian, contact us and we will delete it.',
  },
  {
    heading: 'Services we rely on',
    body: 'Firebase Authentication stores the login and sends password-reset email. Our database, hosted by Neon, stores the profile linked to that Firebase user id. Those providers process data only so Bolnu can run the account. We do not send your password to our database.',
  },
  {
    heading: 'How long we keep it',
    body: 'We keep the profile for as long as the account is open. If you ask us to delete the account, we delete the profile from our database and delete the Firebase login, except where we must keep a record to meet a legal duty.',
  },
  {
    heading: 'Your choices',
    body: `You can request a copy of the profile we store, correct the display name, or ask us to delete the account by emailing ${LEGAL_CONTACT_EMAIL} from the address on the account. You can also reset the password from the sign-in screen.`,
  },
  {
    heading: 'Security',
    body: 'Sign-in is verified with Firebase before any profile is written. The database is not reachable from the app with a password stored in the client. No method of storage is perfectly secure, and you should use a password you do not use on other sites.',
  },
  {
    heading: 'Changes',
    body: 'If this policy changes in a material way, we will update the date on this page. The version you are reading was last updated on ' +
      LEGAL_UPDATED +
      '.',
  },
  {
    heading: 'Contact',
    body: `Privacy questions and deletion requests go to ${LEGAL_CONTACT_EMAIL}.`,
  },
];
