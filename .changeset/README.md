# Changesets

Every pull request that changes the package adds a changeset: a small Markdown file in this folder that names the
bump (`patch`, `minor` or `major`) and says what changed, in words for the people who use the kit. CI runs
`changeset status` on pull requests and fails when a change has none.

```sh
npm run changeset        # asks for the bump and the summary, writes .changeset/<random-name>.md
```

While the version is 0.x, a breaking change is a `minor` bump and everything else a `patch`; 1.0.0 marks the first
stable API. Remove a public export only after one version that marks it deprecated.

At release time `npx changeset version` turns the changesets into the new version in `package.json` and a section in
`CHANGELOG.md`, and deletes them. Publishing is a separate, manual step; no workflow publishes.
