# Security audit — 28 Nov 2026

Code review of `icu-caregiver-copilot`, not a penetration test. Production dependencies: `npm audit --omit=dev` reports 0 vulnerabilities.

## Findings

| Severity | Item | Where | Result |
| --- | --- | --- | --- |
| Info | No hardcoded secrets, tokens, or cloud keys | `src/` | Pass. `.env` is gitignored. |
| Info | No server routes to authenticate | — | There is no API. Authorization is "this browser only". |
| Info | XSS | `src/` | No `dangerouslySetInnerHTML`, `innerHTML`, or `eval`. Notes render as React text. |
| Info | Injection | domain modules | No SQL and no shell. The schema file is documentation. |
| Info | Data leaving the device | `scripts/lint-boundary.mjs` and `domain.test.ts` | `fetch`, XHR, WebSocket, sendBeacon, media capture, and common analytics SDKs fail the build if added under `src`. |
| Info | Phone number | `enrollments.phone_local` | Stored only in `localStorage`. `transmitted` is fixed false. Delete removes the key. The UI does not print the number again. |
| Info | Error text | forms | Validation strings only. No stack traces. |
| Low | Dev-tool advisories | Vitest 2 / Vite 6, development install only | `npm audit` reports issues in `vitest`, `vite`, `esbuild`, and `tinypool`. The suggested fix is Vitest 5, a major upgrade. These packages are not in the production bundle (`npm audit --omit=dev` is clean). The dev server should not be exposed publicly. Revisit before anyone runs the dev server on a shared network. |
| Low | CSP is host-dependent | `public/_headers` | Vite's own preview server does not apply that file. Deploy behind a host that does, or the browser falls back to the `no-referrer` meta tag only. |
| Low | Redaction is incomplete | `src/domain/redact.ts` | It strips common UHID, phone, email, "Dr Name", and "Name Hospital" patterns. A name written another way can remain until the caregiver deletes it. The confirm step is mandatory because of this. |
| Medium | Legal and clinical sign-off are open | plan | Do not enroll a real ICU family on this build. Tracked as a launch gate, not a code defect. |

## Network review

Using the app does not call an API. The only off-site navigation is a user click on the public charter link:

`http://clinicalestablishments.mohfw.gov.in/en/charter-of-patient-rights`

The dossier download is a `Blob` created in the page. It is not uploaded.

## Secrets scan

Searched `src` for console logging, `innerHTML`, `eval`, passwords, API keys, and common token prefixes. No matches in application code.
