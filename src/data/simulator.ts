import type { SimulatorAnswer, SimulatorScenario } from "@/types";

export const simulatorScenarios: SimulatorScenario[] = [
  {
    id: "password-reuse",
    title: "The reused password",
    category: "Account security",
    difficulty: "Beginner",
    minutes: 4,
    icon: "KeyRound",
    situation:
      "You use the same password on three fictional websites: a recipe community, a hobby store, and a small email service. One day, the hobby store discloses a data breach.",
    prompt: "What is the safest next step?",
    choices: [
      {
        id: "keep",
        label: "Keep the same password. The other sites are probably fine.",
        outcome:
          "Attackers use the leaked email and password on other services. The fictional email account is taken over.",
        explanation:
          "Credential stuffing exploits password reuse. A breach at one service can quickly become a breach at many others.",
        correct: false,
      },
      {
        id: "wait",
        label: "Change passwords only if you receive a warning.",
        outcome:
          "No warning arrives. The reused credential is used to access the fictional email account days later.",
        explanation:
          "You may never be told which credential pair is circulating. Waiting for a warning leaves the window open.",
        correct: false,
      },
      {
        id: "unique",
        label: "Use unique passwords and enable MFA on the important accounts.",
        outcome:
          "The leaked credential no longer works elsewhere, and the MFA prompt blocks the simulated sign-in attempt.",
        explanation:
          "Unique passwords break credential reuse. Multi-factor authentication adds a barrier even when a password is exposed.",
        correct: true,
      },
    ],
    defense:
      "Use a password manager to create unique passwords, then turn on an authenticator app or passkey for important accounts.",
    chain: [
      { id: "p1", label: "Reused credential", description: "One password unlocks multiple fictional accounts." },
      { id: "p2", label: "Breach at one service", description: "A fictional site leaks email and password pairs." },
      { id: "p3", label: "Credential stuffing", description: "The pair is tried against other services." },
      { id: "p4", label: "Defense: unique passwords + MFA", description: "Reuse fails and a second check blocks access.", defensive: true },
    ],
  },
  {
    id: "phishing-awareness",
    title: "The urgent delivery fee",
    category: "Phishing",
    difficulty: "Beginner",
    minutes: 4,
    icon: "MailWarning",
    situation:
      "A message claims your parcel is held and asks for a ₹25 redelivery fee through a shortened link. You were not expecting a delivery, but the message uses a familiar courier name.",
    prompt: "How should you respond?",
    choices: [
      {
        id: "pay",
        label: "Pay the small fee. It is only ₹25 and the message looks official.",
        outcome:
          "The demo payment page asks for full card details and a one-time code. The fictional account is exposed.",
        explanation:
          "Small amounts are used to lower suspicion. Payment pages reached through unsolicited links can collect far more than the stated fee.",
        correct: false,
      },
      {
        id: "official",
        label: "Open the courier's official app or website using a saved address and check for the delivery.",
        outcome:
          "No parcel is held. The message is reported, and no payment details are shared.",
        explanation:
          "Navigating independently avoids the attacker's link and lets you confirm the claim with the real service.",
        correct: true,
      },
      {
        id: "reply",
        label: "Reply asking the sender to confirm it is genuine.",
        outcome:
          "The fictional sender replies with more convincing details and another link.",
        explanation:
          "The sender controls the conversation. A reply confirms your number is active and gives the attacker another chance.",
        correct: false,
      },
    ],
    defense:
      "Do not use the contact details in an unexpected message. Open the official app or type the known website address yourself.",
    chain: [
      { id: "ph1", label: "Unexpected message", description: "A familiar brand is used as a pretext." },
      { id: "ph2", label: "Small payment request", description: "A tiny fee lowers your guard." },
      { id: "ph3", label: "Credential harvest", description: "The fake page asks for card and verification data." },
      { id: "ph4", label: "Defense: independent navigation", description: "Checking the official app breaks the chain.", defensive: true },
    ],
  },
  {
    id: "app-permissions",
    title: "The generous flashlight app",
    category: "App privacy",
    difficulty: "Beginner",
    minutes: 3,
    icon: "Flashlight",
    situation:
      "A free flashlight app asks for access to your contacts, microphone, and precise location before you can use the light. The app has no obvious reason to need any of them.",
    prompt: "What is the best choice?",
    choices: [
      {
        id: "allow-all",
        label: "Allow everything. Permissions are normal for free apps.",
        outcome:
          "The fictional app collects contact and location data unrelated to its only feature.",
        explanation:
          "Permissions should match functionality. A flashlight has no core need for contacts or a microphone.",
        correct: false,
      },
      {
        id: "deny",
        label: "Deny unnecessary permissions or choose a different app.",
        outcome:
          "The light still works through the device's built-in control center, and no unrelated data is exposed.",
        explanation:
          "Least privilege applies to apps too. If an app blocks basic functionality over irrelevant permissions, that is a reason to walk away.",
        correct: true,
      },
      {
        id: "background",
        label: "Allow access only in the background so it does not interrupt you.",
        outcome:
          "The fictional app gains persistent access while giving you no visible benefit.",
        explanation:
          "Background access is often more sensitive, not less. It can collect data when the app is not in active use.",
        correct: false,
      },
    ],
    defense:
      "Grant permissions only when a specific feature needs them. Prefer “while using” and review access in your device settings.",
    chain: [
      { id: "ap1", label: "Simple free app", description: "A basic utility asks for unrelated access." },
      { id: "ap2", label: "Broad permissions", description: "Contacts, microphone, and location are requested." },
      { id: "ap3", label: "Unrelated data collection", description: "The app's data access exceeds its purpose." },
      { id: "ap4", label: "Defense: least privilege", description: "Unnecessary permissions are denied.", defensive: true },
    ],
  },
  {
    id: "weak-account-security",
    title: "The shared family password",
    category: "Account hygiene",
    difficulty: "Intermediate",
    minutes: 5,
    icon: "LockKeyhole",
    situation:
      "Your fictional streaming account is protected by a short password shared with four family members. One member used the same password on a forum that was later breached.",
    prompt: "What should you do first?",
    choices: [
      {
        id: "ignore",
        label: "Do nothing. Streaming accounts are not high value.",
        outcome:
          "The shared credential appears in a fictional breach list and the account profile is changed.",
        explanation:
          "Low-value accounts can be used for fraud, harassment, or as a stepping stone to recover other accounts.",
        correct: false,
      },
      {
        id: "rotate",
        label: "Change the password, use a unique passphrase, and turn on MFA for each person's profile where available.",
        outcome:
          "The old credential stops working and the family can keep sharing the account safely.",
        explanation:
          "Rotating the exposed password and adding MFA limits reuse damage while keeping access manageable.",
        correct: true,
      },
      {
        id: "share-new",
        label: "Change it to a new password and send it in the group chat.",
        outcome:
          "The new password is exposed in chat history and to any compromised device in the group.",
        explanation:
          "Sharing secrets in messages weakens an otherwise better password. Use a password manager's secure sharing if available.",
        correct: false,
      },
    ],
    defense:
      "Rotate exposed passwords, use a password manager for sharing, and enable MFA. Avoid sending passwords through chats.",
    chain: [
      { id: "w1", label: "Shared weak password", description: "One credential protects a family account." },
      { id: "w2", label: "Reuse on a forum", description: "The credential is exposed in a breach." },
      { id: "w3", label: "Account takeover", description: "The reused credential opens the streaming account." },
      { id: "w4", label: "Defense: rotate + MFA", description: "The exposed password no longer grants access.", defensive: true },
    ],
  },
  {
    id: "social-engineering",
    title: "The friendly IT call",
    category: "Social engineering",
    difficulty: "Intermediate",
    minutes: 5,
    icon: "PhoneCall",
    situation:
      "Someone calls claiming to be from the fictional IT helpdesk. They know your name and say there is a suspicious login. They ask you to read back the six-digit code sent to your phone.",
    prompt: "What is the safest response?",
    choices: [
      {
        id: "share-code",
        label: "Read the code. They already know your name, so they must be legitimate.",
        outcome:
          "The code resets your fictional account password. The caller disappears.",
        explanation:
          "Knowing your name is not proof of identity. One-time codes are designed to stop someone else from signing in — never share them.",
        correct: false,
      },
      {
        id: "hang-up",
        label: "End the call and contact IT through the internal directory or a known number.",
        outcome:
          "IT confirms no such call was made. The incident is recorded and the code remains private.",
        explanation:
          "Verify the caller through an independent channel. A real helpdesk will understand and expect this.",
        correct: true,
      },
      {
        id: "email",
        label: "Email the caller at the address they provide to confirm.",
        outcome:
          "The provided address belongs to the attacker, who replies with more instructions.",
        explanation:
          "Contact details supplied by the caller are controlled by the caller. Use details from a trusted source.",
        correct: false,
      },
    ],
    defense:
      "Never share one-time codes. Hang up and call back through an independently sourced number or internal directory.",
    chain: [
      { id: "s1", label: "Pretext call", description: "A familiar name and role establish false trust." },
      { id: "s2", label: "Manufactured urgency", description: "A suspicious login creates pressure to act." },
      { id: "s3", label: "One-time code request", description: "The attacker asks for the final authentication factor." },
      { id: "s4", label: "Defense: independent callback", description: "The real helpdesk verifies the call.", defensive: true },
    ],
  },
  {
    id: "missing-mfa",
    title: "The missing second lock",
    category: "MFA",
    difficulty: "Advanced",
    minutes: 5,
    icon: "ShieldEllipsis",
    situation:
      "Your primary fictional email account uses a strong password but no second factor. You receive a notification that someone tried to sign in from another city. The attempt was blocked, but your password may be exposed.",
    prompt: "What is the strongest immediate response?",
    choices: [
      {
        id: "stronger",
        label: "Make the password longer and keep using it without MFA.",
        outcome:
          "A later credential leak exposes the password, and there is no second barrier to stop sign-in.",
        explanation:
          "A strong password helps, but MFA protects you when the password itself is eventually exposed.",
        correct: false,
      },
      {
        id: "mfa",
        label: "Change the password, enable MFA, and review active sessions and recovery options.",
        outcome:
          "The exposed password is replaced, MFA blocks the next sign-in attempt, and an unfamiliar session is removed.",
        explanation:
          "This addresses the credential, adds a second layer, and checks whether the attacker already gained access.",
        correct: true,
      },
      {
        id: "delete",
        label: "Ignore it because the login was already blocked.",
        outcome:
          "The credential remains valid, and the next sign-in attempt succeeds when the password is reused or leaked.",
        explanation:
          "A blocked attempt can be a warning that credentials are circulating. It is a prompt to harden the account, not a reason to relax.",
        correct: false,
      },
    ],
    defense:
      "Enable MFA with an authenticator app or passkey, change the password if it may be exposed, and review active sessions.",
    chain: [
      { id: "m1", label: "Credential exposure", description: "A password may be circulating outside the account." },
      { id: "m2", label: "Sign-in attempt", description: "An unfamiliar location tries the password." },
      { id: "m3", label: "No second factor", description: "A password alone is the only barrier." },
      { id: "m4", label: "Defense: MFA + session review", description: "The account adds a second lock and checks existing access.", defensive: true },
    ],
  },
];

export const initialSimulatorAnswers: SimulatorAnswer[] = [
  {
    scenarioId: "password-reuse",
    choiceId: "unique",
    correct: true,
    points: 100,
    answeredAt: "2026-11-21T10:00:00.000Z",
  },
  {
    scenarioId: "phishing-awareness",
    choiceId: "official",
    correct: true,
    points: 100,
    answeredAt: "2026-11-22T16:20:00.000Z",
  },
  {
    scenarioId: "app-permissions",
    choiceId: "allow-all",
    correct: false,
    points: 25,
    answeredAt: "2026-11-23T09:45:00.000Z",
  },
];

export const simulatorDisclaimer =
  "All scenarios are fictional and educational. They demonstrate defensive decision-making and do not provide operational attack instructions.";
