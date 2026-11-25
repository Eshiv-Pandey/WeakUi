export const PROJECT_GITHUB_URL = "https://github.com/Eshiv-Pandey/WeakUi";
export const MAINTAINER_URL = "https://eshiv.in";
// Set only after the owner's payment profile is approved and can receive support.
const sponsor = process.env.NEXT_PUBLIC_SPONSORSHIP_URL;
export const SPONSORSHIP_URL = sponsor && /^https:\/\//.test(sponsor) ? sponsor : null;
