/**
 * EAS Metadata for the App Store listing (`npx eas-cli metadata:push`, see STORE-RELEASE.md).
 *
 * The words live in listing.json so Google Play's fastlane files are generated from the same
 * source (check_listing.py --write). This file adds what only Apple asks for.
 *
 * Nothing personal or secret is committed. App Review contact details and the demo sign-in are
 * read from the environment of whoever runs the push, and the review block is left out entirely
 * when they are not set, so a push never overwrites App Store Connect with blanks.
 */
const listing = require("./listing.json");

const year = new Date().getFullYear();
const holder = process.env.STORE_COPYRIGHT_HOLDER || listing.copyrightHolder;

function review() {
  const env = process.env;
  if (!env.ASC_REVIEW_EMAIL) return undefined;
  return {
    firstName: env.ASC_REVIEW_FIRST_NAME,
    lastName: env.ASC_REVIEW_LAST_NAME,
    email: env.ASC_REVIEW_EMAIL,
    phone: env.ASC_REVIEW_PHONE,
    demoUsername: env.ASC_REVIEW_DEMO_USERNAME,
    demoPassword: env.ASC_REVIEW_DEMO_PASSWORD,
    demoRequired: true,
    notes: require("fs").readFileSync(require("path").join(__dirname, "review-notes.txt"), "utf8"),
  };
}

module.exports = {
  configVersion: 0,
  apple: {
    ...(holder ? { copyright: `${year} ${holder}` } : {}),
    categories: listing.ios.categories,
    info: {
      "en-US": {
        title: listing.ios.title,
        subtitle: listing.ios.subtitle,
        description: listing.description,
        keywords: listing.ios.keywords.split(","),
        releaseNotes: listing.ios.releaseNotes,
        promoText: listing.ios.promoText,
        marketingUrl: listing.urls.marketing,
        supportUrl: listing.urls.support,
        privacyPolicyUrl: listing.urls.privacy,
      },
    },
    // Content descriptors. The 18+ rating itself is an override set in App Store Connect (see
    // docs/STORE-SUBMISSION.md §5): Apple's 2025 age-rating questions on messaging, user-generated
    // content and age assurance are answered there, not here.
    advisory: {
      alcoholTobaccoOrDrugUseOrReferences: "NONE",
      contests: "NONE",
      gamblingSimulated: "NONE",
      horrorOrFearThemes: "NONE",
      matureOrSuggestiveThemes: "INFREQUENT_OR_MILD",
      medicalOrTreatmentInformation: "NONE",
      profanityOrCrudeHumor: "NONE",
      sexualContentGraphicAndNudity: "NONE",
      sexualContentOrNudity: "NONE",
      violenceCartoonOrFantasy: "NONE",
      violenceRealistic: "NONE",
      violenceRealisticProlongedGraphicOrSadistic: "NONE",
      gambling: false,
      unrestrictedWebAccess: false,
    },
    release: { automaticRelease: false, phasedRelease: true },
    ...(review() ? { review: review() } : {}),
  },
};
