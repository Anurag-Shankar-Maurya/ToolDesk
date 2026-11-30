# Initial import setup

## Environment review

No required user environment variables were found on active application paths.
`GEMINI_API_KEY` and `APP_URL` occur only in `.env.example`; the application
does not read them. `DISABLE_HMR` is optional and defaults to normal watching.
No populated environment files or secret values were inspected.

## Bootstrap blocker

Added executable install and development scripts, plus dependency/config
watch rules. The project has no lockfile, so install uses npm without creating
one. Development directly executes Next.js on the platform-provided port.

`figma make verify-bootstrap` passed preflight and toolchain setup, but failed
installation twice. The install log reports `FETCH_ERROR`: the response from
`https://registry.npmjs.org/eslint-scope` was not valid JSON. Retrying did not
resolve it. No dependency, registry, or application changes were made.

Restore working npm registry/network responses, then rerun
`figma make verify-bootstrap`. After success, audit install/dev lifecycle logs.

## Deployment decision pending

The imported Next.js configuration uses `output: 'standalone'`, not static
export. It is not the supported generated Payload template. Do not assume
the static adapter can serve `.next` or invent a runtime adapter.

Before deployment setup proceeds, obtain user confirmation of a supported
Next.js server hosting approach, or a separately scoped static-export
conversion after compatibility review. No deploy or deploy-preview scripts
were created and no application configuration was changed.

As requested, deployment verification is deferred until bootstrap is ready.
Then run `figma make verify-deploy` and require success. Run
`figma make verify-deploy-preview` before generating preview scripts and follow
its custom Next.js manual-setup diagnostic or applicable skip instructions.
