# Project checks

Run `python3 .quality/check.py` from this repository to run its configured checks.
The same command runs on pull requests in GitHub Actions. When the project has
slow checks or runs on macOS (billed as ten minutes per minute), draft pull
requests start no run and marking a PR ready starts the full one. Before each
push, run `python3 .quality/check.py --quick`: it skips checks marked
`"slow": true` (browser and simulator tests). Before marking a PR ready, run the
full `python3 .quality/check.py` locally where it runs. Dependency installation
is separate: `python3 .quality/check.py --setup` runs the declared setup steps.

The commands live in `.quality/config.json`. Keep them matched to the project's
actual tools and dependencies. A passing result covers only the configured checks;
it does not prove the absence of bugs or replace review of the changed behavior.

After marking a PR ready, confirm GitHub's full run passed, inspect the diff for
unnecessary complexity, and exercise relevant user flows. Validate review findings before fixing them.
Record missing verification honestly; never replace real checks with placeholders.

GitHub runs this workflow when Actions is enabled. It does not itself prohibit
merging a failed PR: required checks need repository branch protection or a ruleset.
No paid AI reviewer, recurring job, or automatic merge is enabled by these files.
