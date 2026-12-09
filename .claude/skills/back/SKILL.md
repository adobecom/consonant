---
name: back
description: Report what an away run did and bring the work the owner keeps into their branch. Use when the owner says "/back", "I'm back", "what got done", "what happened while I was gone". Then "merge", "merge all but BF-4", "show BF-3", or "drop it all". Arg: none, or a run's date if there is more than one.
---

# back — see what got done, keep what is good

Part of the backlog kit (manual in `.backlog/MANUAL.md`). An `away` run
leaves a branch `away/<stamp>`, a folder beside the repo, and a report in
`.backlog/runs/<stamp>.md` on that branch. This skill shows the report,
merges what the owner keeps, marks the items done, and cleans up.

## 1. Find the run

`git worktree list` and `git branch --list "away/*"`. One run: use it. More
than one: list them, newest first, and ask which. None: say so and stop.
Read the report from the away folder.

## 2. Show it

Lead with the count: "4 done, 1 not done, 1 question." Then at most five
lines per group: the id, the model, what now works and how to see it. Then
the questions, each answerable in a few words. If the run is still going
(no report yet), say which item it is on and stop.

End with: "Say merge, merge all but <id>, show <id>, or drop it all."

## 3. What the owner says

- **show BF-3**: the item's commit (`git show --stat` then the diff) and
  how to see it working. Then ask again.
- **merge**, or **merge all but BF-4, BF-6**:
  1. In the away folder, `git revert --no-edit <sha>` for each item left
     out, newest first.
  2. In the main checkout, check that no uncommitted change touches a file
     the branch changes (`git diff --name-only <base>...away/<stamp>`
     against `git status --short`). If one does, name the files and stop;
     the owner decides whether to commit or set them aside.
  3. `git merge --no-ff away/<stamp> -m "away run <stamp>: <ids kept>"`,
     plus any commit trailer the project requires. On a conflict, `git
     merge --abort`, name the files, and stop.
  4. Mark each kept item done in its list in the main checkout (see `log`),
     with the model that did it. Items not done get a note in brackets
     after their text: why, or the open question.
  5. `git worktree remove` the away folder and `git branch -d
     away/<stamp>`.
- **drop it all**: confirm in one line that the branch and its commits will
  be deleted and cannot be brought back. On yes, copy the report into the
  main checkout's `.backlog/runs/` first (it keeps the model record), then
  `git worktree remove
  --force` the folder and `git branch -D away/<stamp>`. Add the notes for
  items not done, as above.

Nothing is pushed. Say so, and that pushing is the owner's call.

## 4. Linear and Jira

For items that came from a tracker, list their keys and offer, in one
question, to move them on (for example to In Review) and to add a comment
with the commit. Do it with the connector only on a yes.

## 5. Which model did well

The reports in `.backlog/runs/` record the model and the result for every
item. When there are ten or more runs since the last look (or when the
owner asks "how are the models doing"), read them all and say in a few
lines what the record shows, for example "sonnet: 9 of 10 docs items kept;
2 of 5 fixes". Suggest a change to the model table in the project's
Backlog section only when the record supports it, and make it only when
the owner says yes.
