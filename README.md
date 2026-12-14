# repo-ready

Check whether an open-source repository is ready for contributors, in one command.

```bash
npx repo-ready .
```

It checks for a license, README, contributing guide, and security policy, verifies
that signing keys and secrets are guarded in `.gitignore`, and flags secret files
that were committed anyway — scanning subdirectories too, so a keystore buried in
`android/app/` still gets caught (`.env.example` is fine, `.env.local` is not).
Each failure comes with the fix. Add `--json` for machine-readable output; the
exit code is non-zero when any check fails, so it can gate CI.

```
PASS  License file
PASS  README
FAIL  Contributing guide
      Add CONTRIBUTING.md so first-time contributors know how to send a pull request.
...
Repo readiness score: 83/100
```

## Why

Maintainers lose contributors to missing basics, and lose signing keys to a missing
`.gitignore` line. This is the five-minute check before you announce a project,
apply to a maintainer program, or invite your first pull request.

## Use as a library

```js
import { checkRepo } from "repo-ready";
const { score, checks } = checkRepo(".");
```

## Contributing

Issues and pull requests welcome. Run `npm test` before sending a change.
First-time contributors: look for `good first issue`.

## License

MIT
