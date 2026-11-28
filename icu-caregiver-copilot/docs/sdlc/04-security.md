# Security

The review notes are in `docs/security/audit.md`. The pilot runbook is in `docs/security/runbook.md`.

## Boundaries that are also security controls

- No application `fetch`, socket, beacon, camera, or microphone. A lint script and a unit test fail the build if those appear under `src`.
- Production `npm audit` reports no vulnerabilities. Dev-tool advisories in Vitest and Vite are not in the production bundle. See the audit.
- React renders text as text. There is no `dangerouslySetInnerHTML`.
- Content-Security-Policy, `nosniff`, `no-referrer`, and a microphone/camera lock are in `public/_headers` for static hosts that honor that file. `index.html` also sends `no-referrer` and `noindex`.
- The external link is the public MoHFW clinical-establishments charter page. Following it is a normal navigation. The app does not attach ledger data to it.

## Clinical safety is part of this phase

The never-say list is tested against every interface string in English, Hindi, and Hinglish, and against every question template. A prognosis sentence ("going to die") does not become a promise. Lab numbers are not colored and are not interpreted.

## Skills used

`auditing-security`, `network-request-auditing`, `incident-response`.
