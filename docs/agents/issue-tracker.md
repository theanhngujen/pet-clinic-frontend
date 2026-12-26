# Issue Tracker

The workflow below uses GitHub Issues and the `gh` CLI. Frontend issues live in [theanhngujen/pet-clinic-frontend](https://github.com/theanhngujen/pet-clinic-frontend), the `origin` remote of this checkout. Use the backend tracker for API dependencies linked to the frontend issue.

## Common operations

Use `--repo <owner/repo>` when the target is known and the working directory does not identify it. For GitHub API commands, fill in the owner and repository of the issue named in the path.

| Operation | Command |
| --- | --- |
| Read an issue | `gh issue view <number> --json number,title,body,state,labels,comments,closedByPullRequestsReferences` |
| List issues | `gh issue list --state open --json number,title,body,labels,assignees` and add `--label` to filter |
| Publish a spec as an issue | `gh issue create --title "<title>" --body-file <file>` |
| Comment | `gh issue comment <number> --body-file <file>` |
| Set triage labels | `gh issue edit <number> --add-label "<label>"` or `--remove-label "<label>"` using the [triage mapping](triage-labels.md) |
| Close an issue | `gh issue close <number>` after recording the resolution |

Use Issues for triage and PRs to trace implementation. GitHub shares numbers across issues and PRs. When given a bare number, use the surrounding context or check `gh pr view <number>` and `gh issue view <number>` to resolve it.

## Fetch the relevant ticket

1. Read the issue and its comments. For a closed issue, report its status and link any closing PR. Continue with a follow-up only when the task calls for one.
2. Read open blockers and downstream issues using the `blocked_by` and `blocking` relationships. For example, `gh api repos/<owner>/<repo>/issues/<number>/dependencies/blocked_by --jq '.[] | select(.state == "open")'`. Check linked backend tickets when a frontend flow depends on an API capability.
3. Trace each acceptance criterion to the app, screen or interaction and role that demonstrates it. Add the API operation or field when applicable, plus anything missing. Cover each role and state named in the criterion.
4. Share dependencies that change the implementation. When a later issue depends on a screen behavior, API field or state exposed by this task, capture that detail on the later issue's acceptance criteria as part of the authorized tracker work.

## Wayfinding

- **Map and tickets.** Use a parent issue labeled `wayfinder:map` for Notes, Decisions-so-far and Fog. Link child issues with `gh issue create --parent <parent> ...` or `gh issue edit <parent> --add-sub-issue <child>`. Label each child `wayfinder:<type>`, where `<type>` is `research`, `prototype`, `grilling` or `task`. If sub-issues are unavailable, list children in the parent's task list and include `Part of #<parent>` in each child.
- **Dependencies.** Record the blocker on the child with `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-id>`. Get the blocker's numeric database ID with `gh api repos/<owner>/<repo>/issues/<number> --jq .id`. If native dependencies are unavailable, use a `Blocked by: #<number>` line, or a full issue URL for another repository.
- **Choose and claim.** In map order, pick the first open child with zero open blockers and no assignee. Claim it with `gh issue edit <number> --add-assignee "@me"` when tracker writes are authorized.
- **Resolve.** Record the answer and relevant evidence on the child, close it and add a brief decision with an issue link to the map.
