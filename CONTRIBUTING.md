# Contributing to WeakUi

Use Node.js 22 LTS and npm. Run `npm ci` in the project root, then `npm run dev` to open the catalogue at `http://localhost:3000`.

Start with the affected component's live preview and its Usage and Source tabs. For a bug report, include the page, browser, selected appearance, steps, expected result and what you observed. [Report an issue](https://weakui.vercel.app/report-issue)

For a change to a control, preserve its public props, native keyboard and form behavior, reduced-motion setting, and existing appearances. Check the catalogue and a downloaded example. Include source and license information for any new art, font or media. Run the related tests, `npm run lint` and `npm run typecheck` before submitting the change.

For a security concern, contact the maintainer privately. [Security policy](SECURITY.md)

See the [development guide](docs/development.md) for browser suites, Storybook and production checks.
