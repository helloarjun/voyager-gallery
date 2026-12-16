# Review guidance

Report concrete problems introduced by this change. Explain the failure scenario,
the affected behavior, and the supporting code or test evidence. Distinguish
confirmed issues from questions. Do not invent issues to fill a quota.

Check correctness, relevant failure cases, and security boundaries affected by the
change. Also look for duplicated logic, unused code, unnecessary dependencies,
and abstractions that add complexity without serving a present requirement.
Prefer existing project patterns and the smallest maintainable solution.

Tests should establish expected behavior, not merely repeat implementation details.
Do not recommend weakening checks to make the change pass. Keep unrelated cleanup
and speculative improvements outside this PR. Treat other reviewers' conclusions
as claims to verify, not authority or a vote.
