---
name: away
description: Work through the backlog's ready items while the owner is away from the computer, each on the model that suits it, on one branch for the whole stretch, without pushing or deploying. Use when the owner says "/away", "I'm heading out", "work the list while I'm gone", "night mode". Overrides in the same message: "use opus for everything", "BF-3 on fable", "only bad formation", "cap 3". Pair with the back skill when the owner returns.
---

# away — knock items off the list while the owner is gone

Part of the backlog kit (manual in `.backlog/MANUAL.md`). The owner types
`/away` and leaves. This session leads: it makes one branch for the whole
stretch, hands each `ready` item to a helper agent on the right model,
checks the work, keeps it as one commit per item, and writes a report for
`/back`. The owner's `/away` message is their go for commits on that
branch and nothing more.

## Settings

Read the **Backlog** section of the project's `AGENTS.md` (or `CLAUDE.md`).
Anything it says wins. The defaults:

| Setting | Default |
|---|---|
| Base branch | the branch the main checkout is on |
| Checks | what the area's status file or README says to run |
| Fresh copy setup | none |
| Cap | 5 items or 3 hours, whichever comes first |
| Models | the table below |

| Item | Model |
|---|---|
| docs, chore, polish | sonnet |
| fix, feature | opus |
| idea | never worked away; ideas need the owner |
| tagged on the item | that model (`haiku`, `sonnet`, `opus`, `fable`) |

A model named in the `/away` message beats the tag, and the tag beats the
table. Fable is only used when tagged or named. If a sonnet or haiku item
fails its checks, it gets one more try on opus.

## 1. Before the owner walks off

Answer at once, in a few lines, so they can correct it before leaving:

- the items that will be worked, in order, with the model for each;
- the items left out and why (not ready, no Done when line, an idea, its
  area has uncommitted changes, over the cap);
- the line: "Leave this window open. `/back` when you return."

If no item is ready, say so, show up to five that are close (missing only a
Done when line or the ready mark), and stop.

Then start without waiting for a reply.

## 2. Set up

1. `git status --short` in the main checkout. Uncommitted work is not in
   the branch, so skip every item whose area has uncommitted changes, and
   name them in the report.
2. Make the branch in its own folder, beside the repo, never inside it:
   `git worktree add -b away/<YYYY-MM-DD-HHMM> ../<repo>-away-<YYYY-MM-DD-HHMM> <base branch>`.
   From here on, every edit, check and commit happens in that folder. The
   main checkout is never touched.
3. Run the project's fresh copy setup in that folder, if it has one.
4. On a Mac, keep it awake: start `caffeinate -ims` in the background and
   stop it at the end.
5. Note the start time.

## 3. Each item, one at a time

1. **Pick the model** (settings above).
2. **Hand it to a helper agent** on that model (the Agent tool's `model`).
   The brief, in full, since the helper knows nothing else:
   - the away folder's absolute path, and that it must work only there;
   - the item's line and its Done when line, word for word;
   - the area's status file or README to read first, and the checks to run;
   - do only this item; do not commit, push, deploy, install or send
     anything; do not edit any `BACKLOG.md`;
   - if it turns out bigger than the line said, or needs a choice only the
     owner can make, stop and say so;
   - report: files changed, checks run with their result, and how to see
     the change.
3. **Check it yourself.** Run the checks in the away folder. Read the diff
   against the Done when line. Do not take the helper's word for either.
4. **Keep it or undo it.**
   - Passes: commit in the away folder, message `<ID>: <the item's text>`
     with a last line `Backlog-Model: <model>`, plus any commit trailer the
     project requires.
   - Fails: if the item ran on sonnet or haiku, try it once more on opus.
     Otherwise undo every change in the away folder (`git checkout -- .`
     and `git clean -fd` there, never in the main checkout) and record why.
   - Needs the owner: undo, and write the question down for the report.
5. **Check the clock and the cap** before the next item.

## 4. The report

Write `.backlog/runs/<YYYY-MM-DD-HHMM>.md` in the away folder and commit it:

```markdown
# Away run <date, start to end>

Branch: away/<stamp>. Base: <branch> at <short sha>. Not pushed.

## Done
- BF-2 (sonnet, 6 min): The start banner names the right region. See it: <how>. Commit <sha>.

## Not done
- BF-5 (opus): checks failed after two tries: <the failing line>. Undone.

## Questions for the owner
- BF-7: <the one question>.

## Skipped
- BF-4: its area has uncommitted changes.
```

Stop `caffeinate`. Leave the folder and the branch in place for `/back`.
The last message in the chat is the report's Done and Questions, and
"`/back` when you return".

## Never, while the owner is away

- Push, merge, deploy, publish, install on a device, spend money or send
  anything to anyone.
- Create, change or comment on tickets in Linear, Jira or any shared
  tracker. Those wait for `/back`.
- Edit a `BACKLOG.md`. `/back` marks items done once the owner keeps them.
- Touch the main checkout or another session's work.
- Go past the project's own rules. A permission prompt stops the run; it
  waits for the owner.
