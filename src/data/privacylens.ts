import type { FictionalApp, PermissionDefinition } from "@/types";

export const permissionDefinitions: PermissionDefinition[] = [
  {
    id: "camera",
    name: "Camera",
    icon: "Camera",
    description: "Lets an app capture photos and video while you are using it.",
    risk: "Can capture whatever is in view, including documents, screens, or people nearby.",
    guidance: "Allow only for apps where taking a photo or scanning is part of the core task.",
  },
  {
    id: "microphone",
    name: "Microphone",
    icon: "Mic",
    description: "Lets an app record audio from your surroundings.",
    risk: "Audio can capture private conversations and background details.",
    guidance: "Prefer “only while using” access and revoke it from apps you rarely use.",
  },
  {
    id: "location",
    name: "Location",
    icon: "MapPin",
    description: "Shares your approximate or precise physical location.",
    risk: "Repeated location access can reveal home, work, and daily routines.",
    guidance: "Choose approximate location unless precise access is required for the task.",
  },
  {
    id: "contacts",
    name: "Contacts",
    icon: "Contact",
    description: "Allows an app to read names, phone numbers, and email addresses from your address book.",
    risk: "Contact data can reveal your social graph and expose people who never chose the app.",
    guidance: "Deny contact access for games, editing tools, and most shopping apps.",
  },
  {
    id: "photos",
    name: "Photos",
    icon: "Images",
    description: "Grants access to some or all photos in your library.",
    risk: "Photos can contain identity documents, locations, and sensitive metadata.",
    guidance: "Use “selected photos” and share only the images needed for the task.",
  },
  {
    id: "files",
    name: "Files",
    icon: "FolderOpen",
    description: "Allows an app to browse or save files in shared storage.",
    risk: "Broad file access can expose downloaded statements, contracts, and private documents.",
    guidance: "Prefer apps that let you pick a single file instead of requesting broad storage access.",
  },
  {
    id: "notifications",
    name: "Notifications",
    icon: "Bell",
    description: "Allows an app to send alerts, reminders, and promotional messages.",
    risk: "Frequent notifications can distract from real warnings and be used for pressure tactics.",
    guidance: "Allow notifications only where timely information is genuinely useful.",
  },
];

export const fictionalApps: FictionalApp[] = [
  {
    id: "app-frameflow",
    name: "FrameFlow",
    category: "Photo & video editing",
    icon: "Aperture",
    color: "#8b5cf6",
    lastUsed: "2 days ago",
    permissions: [
      { permission: "photos", access: "allowed", necessary: true, note: "Needed to edit selected images." },
      { permission: "camera", access: "allowed", necessary: true, note: "Used for the in-app capture tool." },
      { permission: "contacts", access: "allowed", necessary: false, note: "No editing feature needs your address book." },
      { permission: "notifications", access: "limited", necessary: false, note: "Only tips; not required for editing." },
    ],
    observation:
      "A photo editor requesting your full contact list stands out as unnecessary for the app's stated purpose.",
    suggestedAction: "Change Contacts to “Deny” and limit Photos to selected images.",
  },
  {
    id: "app-nearbite",
    name: "NearBite",
    category: "Food delivery",
    icon: "UtensilsCrossed",
    color: "#f59e0b",
    lastUsed: "Today",
    permissions: [
      { permission: "location", access: "allowed", necessary: true, note: "Used to find nearby restaurants and delivery areas." },
      { permission: "notifications", access: "allowed", necessary: true, note: "Order updates rely on notifications." },
      { permission: "microphone", access: "ask", necessary: false, note: "Optional voice search; asking is reasonable." },
      { permission: "contacts", access: "allowed", necessary: false, note: "Sharing an order does not require the full contact list." },
    ],
    observation:
      "Location and notifications are reasonable, but broad contact access is not needed for food delivery.",
    suggestedAction: "Switch Location to approximate and deny Contacts access.",
  },
  {
    id: "app-studynest",
    name: "StudyNest",
    category: "Education",
    icon: "GraduationCap",
    color: "#0ea5e9",
    lastUsed: "5 days ago",
    permissions: [
      { permission: "files", access: "allowed", necessary: true, note: "Used to upload course materials." },
      { permission: "microphone", access: "limited", necessary: true, note: "Used only for optional practice recordings." },
      { permission: "camera", access: "denied", necessary: false, note: "You have already denied camera access." },
      { permission: "notifications", access: "allowed", necessary: true, note: "Class reminders and assignment deadlines." },
    ],
    observation:
      "The current permission set is relatively lean. The limited microphone access is a good example of minimum necessary use.",
    suggestedAction: "Keep the current setup and review it again next month.",
  },
  {
    id: "app-fitpulse",
    name: "FitPulse",
    category: "Health & fitness",
    icon: "Activity",
    color: "#10b981",
    lastUsed: "Yesterday",
    permissions: [
      { permission: "location", access: "allowed", necessary: true, note: "Used for outdoor route tracking." },
      { permission: "notifications", access: "allowed", necessary: true, note: "Workout reminders and activity goals." },
      { permission: "microphone", access: "denied", necessary: false, note: "Not needed for activity tracking." },
      { permission: "contacts", access: "denied", necessary: false, note: "Contact access has been correctly denied." },
    ],
    observation:
      "This sample app has a focused permission set. Location is the only permission worth revisiting for precision.",
    suggestedAction: "Consider approximate location when you are not tracking an outdoor workout.",
  },
  {
    id: "app-walletone",
    name: "WalletOne",
    category: "Finance",
    icon: "WalletCards",
    color: "#2563eb",
    lastUsed: "Today",
    permissions: [
      { permission: "camera", access: "allowed", necessary: true, note: "Used to scan QR codes and documents." },
      { permission: "files", access: "allowed", necessary: true, note: "Used for downloading statements." },
      { permission: "notifications", access: "allowed", necessary: true, note: "Transaction alerts should stay enabled." },
      { permission: "contacts", access: "allowed", necessary: false, note: "Payments can be sent using a number you enter manually." },
    ],
    observation:
      "A finance app needs strong alerts and scanning, but full contact access increases exposure without a clear benefit.",
    suggestedAction: "Deny Contacts access and keep transaction notifications enabled.",
  },
  {
    id: "app-chatterbox",
    name: "ChatterBox",
    category: "Social networking",
    icon: "MessageCircle",
    color: "#ec4899",
    lastUsed: "Today",
    permissions: [
      { permission: "contacts", access: "allowed", necessary: false, note: "Friend suggestions are convenient, not essential." },
      { permission: "photos", access: "allowed", necessary: true, note: "Needed for posting images." },
      { permission: "camera", access: "allowed", necessary: true, note: "Used for in-app stories and capture." },
      { permission: "microphone", access: "allowed", necessary: true, note: "Used for voice notes and video." },
      { permission: "location", access: "limited", necessary: false, note: "Location is only needed when tagging a place." },
      { permission: "notifications", access: "allowed", necessary: false, note: "Frequent alerts may be more distracting than useful." },
    ],
    observation:
      "Social apps often request more than a single feature needs. Full contact access and always-on notifications are the main concerns here.",
    suggestedAction: "Deny Contacts, use selected photos, and reduce notifications to direct messages only.",
  },
];

export const privacyChecklist = [
  {
    id: "check-os-permissions",
    title: "Open your device permission settings",
    description: "On iOS: Settings → Privacy & Security. On Android: Settings → Privacy → Permission manager.",
  },
  {
    id: "check-camera",
    title: "Review camera and microphone access",
    description: "Remove access from apps that do not need it. Prefer “while using the app” over “always”.",
  },
  {
    id: "check-location",
    title: "Move location to approximate",
    description: "Use precise location only when actively navigating or tracking a workout.",
  },
  {
    id: "check-contacts",
    title: "Revoke unnecessary contact access",
    description: "Games, editors, and most shopping apps do not need your address book.",
  },
  {
    id: "check-photos",
    title: "Limit photo access",
    description: "Choose selected photos instead of full-library access where the platform supports it.",
  },
  {
    id: "check-notifications",
    title: "Reduce notification noise",
    description: "Turn off promotional notifications and keep alerts that matter for security or transactions.",
  },
  {
    id: "check-removal",
    title: "Remove unused apps",
    description: "An app you have not opened in months does not need ongoing access to your device.",
  },
];

export const privacyLensDisclaimer =
  "All applications and permissions shown in PrivacyLens are fictional sample data. This dashboard does not inspect, detect, or read permissions from your actual device. Use your operating system's settings for a real review.";
