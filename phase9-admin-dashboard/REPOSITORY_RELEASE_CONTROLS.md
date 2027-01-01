# Repository release controls — read-only verification and staged plan

**Date: 2026-12-31. Status: HOLD.** No security setting, branch protection rule, workflow, permission, GitHub Pages deployment, or automated publishing action has been changed.

## Directly observed

- GitHub repository metadata: public repository, default branch `main`, auto-merge disabled.
- Public GitHub branch API for `main` reported `protected: false`, protection disabled, and no required checks. The active branch rules API returned an empty array.
- GitHub connector returned no combined commit statuses and no push-triggered workflow runs for the checked main baseline and the candidate checkpoint. This is a point-in-time result for those commits, not proof that no workflows exist. Locally run tests are not provider status checks.
- Main baseline at inspection: `1d60893067522e22ef40f7041ac1485b039c8f50`. Candidate remains an unmerged branch; no user identity or authentication data collected.

**Branch protection is not satisfied.** Do not activate the future admin GitHub integration or publishing path until live authentication/authorization, branch controls, and real required checks are verified. No main mutation, direct publish, force push, auto-merge, or GitHub App creation authorized.

## Proposed free-tier sequence — future, separately approved

1. **Prepare the rollback baseline.** Recheck live public GitHub Pages access, preserve source settings, record main's current SHA, repository visibility, existing workflows, and publishing dependencies. Keep Pages, DNS, email, search configuration, analytics, and existing public PWA unchanged. Verify which merge strategies are currently allowed before selecting a workflow. No direct push test to main.
2. **Review the required-check design, without activating it.** A separately approved CI change must be usable on ordinary public website PRs, not only a branch containing admin-development files. Use GitHub-hosted standard runners for this public repository, short timeout, read-only repository contents permissions, no deployment, no secrets, no caches/artifacts, no paid or larger runners, no external account connections, and no pull_request_target execution of untrusted changes. Pin dependencies/actions to reviewed immutable versions if any are needed. For Phase 9, run all offline source tests where the candidate files exist. Validate public website smoke/build/accessibility appropriately for regular website changes. Do not make a check required until the check exists, runs for every relevant PR without path filtering that can leave it pending, and is observed succeeding and failing in safe test contexts.
3. **Propose a targeted main-only ruleset.** Require changes via PR, restrict branch deletion and non-fast-forward/force-push changes, and add the known passing required status check after validation. No broad bypass actor, no new collaborator and no app permission grant. Preserve existing publishing workflow until the owner approves the change. GitHub Free supports branch rulesets on public repositories. Keep auto-merge off.
4. **Handle single-owner review explicitly.** A required approving review count of one would require an eligible independent reviewer; authors cannot approve their own PR. A zero-review PR rule can enforce the PR boundary but does not enforce owner approval or establish separation of duties. If using zero reviews for a single-owner project, explicitly document the limitation: the owner manually reviews and approves the exact proposal and independently initiates the merge with passing checks. Never simulate an approval or grant a second account access merely to satisfy the checkbox. If project policy requires independent approval, hold publishing until an appropriate authorized mechanism exists.
5. **Validate the targeted rules and recovery.** Re-read active branch rules and classic protection indicators, verify the selected ruleset targets only main, check a non-destructive test PR/status behavior and owner-controlled recovery. Do not intentionally push directly to main to test rejection because it may publish if the rule is misconfigured. If a live change is proposed, obtain distinct owner approval and explain possible impact on existing publishing. Rollback or exception changes also need explicit approval. Preserve branch protection during future content recovery via a reviewed revert PR.
6. **Release gate remains closed.** A future GitHub App needs separate approval for only the required permission to create proposed changes/PRs for this repository. It must not bypass protection, access any other repository, merge or directly publish, or store credentials client-side. Agent Lee remains disabled. The branch rule and CI plan are not a substitute for the blocked live non-owner denial, session revocation, CSRF, real authorization, browser and other release gates.

## Provider references (checked 2026-12-31)

- https://docs.github.com/en/rest/repos/rules#get-rules-for-a-branch
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
- https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/approving-a-pull-request-with-required-reviews
- https://docs.github.com/en/actions/concepts/billing-and-usage

This is an assessment and plan only. No GitHub setting, check, workflow or deployment has been activated.


## Offline CI command prepared — 2026-12-31

In the isolated candidate branch, run from a checkout containing both Phase 9 source directories with Node 24:

```sh
node phase9-admin-dashboard/run-offline-checks.mjs
```

This dependency-free entry point explicitly requires the 15 source/test files and eight test suites, checks syntax, runs each named suite with TAP summaries, rejects unexpected counts, missing files, nonzero exits, timeouts, skipped/cancelled/todo tests and incomplete summaries, and prints the release HOLD even after success. It strips provider credentials and NODE_OPTIONS from subprocess environments by allowing only a narrow ordinary OS process-environment set. This is not a sandbox or tamper-proof check; CI still needs a trusted workflow revision, read-only permissions, no secrets, no deployment and code review. Browser test is deliberately not included because Chromium is unavailable; live security acceptance is deliberately not represented as a CI test.

At this checkpoint all 15 local input source/test Git object hashes exactly matched the candidate branch, and the one-command run passed **299/299**: 266 candidate and release-preflight checks plus the original 33 probe checks. Three temporary synthetic negative runs (missing suite, skipped/incomplete suite, and failed suite) exited nonzero as intended. No original source or test was changed during the negative runs.

The command is an unactivated entry point, not a registered GitHub Actions status check. Before configuring required checks, establish an independently reviewed public-site PR workflow and verify the actual check in provider UI. Do not require this particular Phase 9 check on ordinary website PRs before its dependencies have been approved and integrated. No GitHub workflow file was installed, no pipeline or billing service started, no branch rule changed, and no live action occurred.


## Isolated GitHub-hosted validation trial — 2026-12-31 (Eastern time)

The previously local-only entry point is now exercised by an isolated GitHub Actions trial. The workflow file `.github/workflows/phase9-offline-verification.yml` was added **only to the phase-9-read-only-dashboard branch**, commit `767225b11bcca19e52b3016e4bf85c19a0dc0ca4`. It runs only on pushes to that exact branch affecting the validation workflow or Phase 9 .mjs files; the job additionally checks the repository and ref. Standard Ubuntu 24.04 hosted runner, five-minute timeout, read-only contents permission, no deployment environment, no artifact/caching, no secrets, no provider credentials, no new installations, no publish/merge operations. Checkout and setup-node are pinned to the reviewed official release SHAs, checkout credential persistence disabled, Node package-manager caching disabled, and checked-out SHA compared to the event commit. The implicit GitHub job token is read-only and not persisted by checkout. The standard-hosted runner is free for a public repository according to GitHub billing documentation; no paid/larger runner or service was selected.

**Provider-observed outcome:** [GitHub Actions run 53077135413](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53077135413) completed successfully; job `Phase 9 synthetic security checks` (ID 164358044132) and exact checkout, setup-node, and validation steps succeeded. Filtered job logs confirmed Node v24.22.3, all eight suite totals, **299/299 passed**, and the explicit release HOLD. Earlier local run used Node v24.24.0. This is an actual provider-run offline test, not proof of Cloudflare authentication or live authorization.

The workflow is intentionally not a main-branch PR workflow and is **not configured as a required status check**. Do not merge this development branch or add its check as a requirement for ordinary website PRs. Before doing so, separately approve the public-site-compatible check design and targeted protection rules in this document. At the workflow-commit verification main remained at the baseline, with additions confined to the two development directories and precisely this dedicated workflow file. No public website code, Pages workflow, settings, credentials, access policy, branch protection, analytics, or publishing changed. Live gates remain HOLD.
