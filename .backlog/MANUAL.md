# Backlog manual

How to use the backlog kit day to day. People read the first half; agents
read all of it.

## What to say

**Adding and changing**

| You say | What happens |
|---|---|
| `log: the hangar prices feel low` | One item goes on the list. The agent says its id and goes back to the task. |
| `log that` | The last idea you mentioned goes on the list. |
| `log: urgent, the login page is broken` | It goes under **Now**. "someday" puts it under **Someday**. |
| `BF-3 done` / `BF-3 drop` | Marked done, or moved to Done as dropped. Nothing is deleted. |
| `BF-3 to now` | Moved to **Now** (or soon, someday). |
| `BF-3 ready` | Safe to do without you. The agent asks for a "Done when" line if it has none. |
| `BF-3 on fable` | That item always gets that model. |
| `file them` | Local items go to Linear or Jira, after you see them. |

**Working the list**

| You say | What happens |
|---|---|
| `/next` | The top five where you are working, each with a time and a model, and a pick. |
| `/next all` / `/next ready` | Across every list, or only the ready items. |
| `go`, or `/next BF-3` | That one item, with you there. `/next BF-3 on sonnet` picks the model. |
| `/away` | Works the ready items while you are gone. |
| `/away, use opus for everything` | Overrides the models for this run. Also: `BF-3 on fable`, `only bad formation`, `cap 3`. |
| `/back` | What the run did, one line per item. |
| `merge` / `merge all but BF-4` | Keeps the work, marks the items done, cleans up. |
| `show BF-3` / `drop it all` | The change for one item, or throw the run away. |

You can also open `BACKLOG.md` and edit it by hand. One item per line.

## A list

```markdown
# Bad Formation backlog

Ids start with BF. Kinds: fix, feature, polish, docs, idea, chore.

## Now

- [ ] BF-1 chore: Fly 0.55.0 on the Deck. (Dec 7)

## Soon

- [ ] BF-2 fix, ready: The start banner names the wrong region. (Dec 7)
  Done when: starting in the Desert shows THE DESERT; the rules checks pass.
- [ ] BF-7 feature, fable: A globe on the title screen. (Dec 7)

## Someday

- [ ] BF-6 polish: The ground should follow the regions like the clouds do. (Dec 7)

## Done

- [x] BF-4 polish: Shots lose contrast over white cloud. (Dec 7, done Dec 9 in 0.55.2, sonnet)
```

- **Priorities:** Now, Soon, Someday. With no word from you, Soon.
- **Kinds:** fix (broken), feature (new), polish (works, could be better),
  docs, idea (not decided), chore (upkeep).
- **ready:** small, clear, and with a **Done when** line: what you could
  look at or run to know it is finished. Only ready items are worked while
  you are away. A good Done when line is what makes away runs work.
- **A model after the kind** picks who works it.
- **Ids** never change and are never reused.
- **Done stays.** Finished and dropped items are the record.

One `BACKLOG.md` at the root suits a single project. A repo with several
apps keeps one per app beside its status file, plus a root list for the
rest. The project's Backlog section says which.

A list is not the plan. Big pieces of work belong in a plan or status file.
The list is for what comes up along the way.

## Away runs

1. Commit what you have. Uncommitted work is invisible to the run, and the
   run skips anything in an area with uncommitted changes.
2. Say `/away`. It answers at once with what it will do, in order, and on
   which model. Correct it then if you need to.
3. Leave the window open and the computer plugged in.
4. When you return, `/back`.

**Models.** Unless the project changes it: docs, chores and polish on
Sonnet; fixes and features on Opus; ideas are never worked away; Fable only
when an item is tagged or you name it. A Sonnet item that fails its checks
gets one more try on Opus. Every run report records which model did what,
and after ten runs `/back` says what the record shows and suggests changes
to the table.

**One branch per run.** Every item is one commit on `away/<date-time>`, in
its own folder beside the repo. `merge all but BF-4` undoes that one commit
and keeps the rest. After `/back` the branch and folder are gone.

**What a run never does:** push, merge, deploy, install on a device, spend
money, send anything, or touch Linear or Jira. Those wait for you.

**Usage.** A run uses the same limits as your daytime work. The cap (5
items or 3 hours) protects the week. Look at your usage the morning after
the first few runs and change the cap to fit.

## Linear and Jira

A project whose team keeps its backlog in Linear or Jira says so in its
Backlog section. Then:

- `log: …` still writes locally first, under **To file**, so logging stays
  instant and nothing lands in a shared tracker unseen.
- `file them` shows the tickets as they would be created, and creates them
  on your yes, through the Linear or Atlassian connector.
- `/next` and `/away` can work tickets assigned to you. `/back` offers to
  move them on and add the commit; nothing changes there without your yes.
- Projects with a tracker you do not use: leave the setting on markdown.

## For agents

- Read the project's Backlog section first. It wins over this manual.
- When the owner brings up something off the current task, log it with one
  line of reply and return to the task. Do not start it. Do not discuss it
  unless asked.
- Something you notice yourself and will not fix now goes on the list too.
- When you finish a logged item, mark it done without being asked.
- Never delete lines, and never write secrets or personal data into a list.
