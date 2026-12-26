# Security

Skills here are Markdown instructions that an agent loads into its context. They contain no scripts, make no network calls and collect no data. The build tooling runs locally and offline.

Please [report privately](https://github.com/JobaerAhamed/by-the-books/security/advisories/new), through a GitHub security advisory on this repository, if you find

- shipped guidance that leads an agent toward an unsafe action,
- text in a package that tries to override a user's instructions or exfiltrate data,
- a way to make the build, archive or install tools write outside the project or the chosen skills directory, or run code.

Include the skill name, its `metadata.version` and a prompt that reproduces the problem. Expect a first response within a week.

Before 1.0, only the latest release and `main` get fixes.

Before installing any skill from any source, read its SKILL.md. Verify a downloaded archive against `SHA256SUMS`.
