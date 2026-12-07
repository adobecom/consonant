---
name: log
description: Put a side idea, fix, feature or chore on the project's backlog in one line, without leaving the task at hand. Use when the owner says "log", "log that", "add that to the list", "backlog it", "later", or brings up something off the current task. Also marks items done ("BF-3 done"), drops them, moves them ("BF-3 to now"), marks them ready, tags a model ("BF-3 on fable"), and files local items to Linear or Jira ("file them"). Arg: the thing to log, or an item id with done / drop / now / soon / someday / ready / on <model>, or "file".
---

# log — catch it, file it, keep going

Part of the backlog kit (version in `.backlog/VERSION`, manual in
`.backlog/MANUAL.md`). The owner gets ideas while working on something else.
Chat is not a record: it ends, and it does not reach their phone. This skill
writes each idea down where the project keeps its list, so the current task
stays the current task. Logging takes one line and no discussion.

## Read the project's settings first

The **Backlog** section of the project's `AGENTS.md` (or `CLAUDE.md`) says
where lists live, who the owner is, and where the list is kept (markdown,
Linear or Jira). It wins over anything here. With no such section: one
`BACKLOG.md` at the repo root, kept in markdown.

If a list file does not exist, copy `.backlog/BACKLOG.template.md` into
place and fill in the name and prefix.

## An item

One line, plain enough to read out loud, with an optional second line:

```
- [ ] BF-12 fix: The start banner names the wrong region. (Dec 7)
- [ ] BF-13 feature, ready: Show the run's total scrap on the hangar page. (Dec 7)
  Done when: the hangar page shows the run's scrap under the total; the checks pass.
- [ ] BF-14 idea, fable: Make the map a globe you can spin. (Dec 7)
- [x] BF-9 polish: Shots lose contrast over white cloud. (Dec 7, done Dec 9 in 0.55.2, sonnet)
```

- **Id:** the list's prefix and the next number after the highest one in
  the file, Done included. Never reused. A new list gets a two- or
  three-letter prefix from its name that no other list in the repo uses.
- **Kind:** fix, feature, polish, docs, idea or chore.
- **ready:** small enough, and clear enough to finish without asking the
  owner anything. An item is only `ready` with a **Done when** line.
- **Model tag** (optional): `sonnet`, `opus`, `fable` or `haiku` after the
  kind, when the owner wants that model for this item. Without one, the
  project's model table decides (see the `away` skill).
- **Text:** what is wrong or wanted, in the owner's words where their words
  carry the point. Not how to fix it, unless they said how.
- **Date logged**, short (`Dec 7`).
- **Done when** (second line, indented two spaces): what someone can see
  or run to know it is finished. Write one whenever the owner's words make
  it clear; never invent one they would not agree with.

## Logging

1. Work out which list from what the item is about, not from the folder
   this session happens to be in. If two fit, use the one it changes most
   and say which.
2. Priority from the owner's words: "urgent", "now", "before the launch"
   is **Now**; "someday", "would be cool" is **Someday**; anything else is
   **Soon**.
3. Append it to the bottom of that section.
4. Answer in one line: the id, the file, the priority. Go straight back to
   the task in hand. Do not start on the item and do not discuss it unless
   the owner asks.

Several things in one message become several items.

## Changing an item

- `BF-3 done`: tick the box, add `done <date>` (the version, if the
  project has versions, and the model, if an `away` run did it) inside the
  brackets, and move the line to the top of **Done**.
- `BF-3 drop`: move it to the top of **Done** with `dropped <date>`, box
  left empty.
- `BF-3 to now` (or soon, someday): move it to the bottom of that section.
- `BF-3 ready`: add `ready` after the kind. If it has no **Done when**
  line, ask the owner for one in a single question, then add both.
- `BF-3 on fable` (or any model): add or replace the model tag.

When a session finishes a logged item as part of other work, it marks it
done the same way without being asked.

## Projects kept in Linear or Jira

When the settings say the list is kept in **Linear** or **Jira**, that
tracker is shared with other people, so nothing is written there without
the owner seeing it first:

- `log: …` still writes to the local `BACKLOG.md`, under **To file**, in
  the same one-line shape (make the **To file** and **Filed** sections
  above **Done** if the list has none). The task carries on.
- `file them` (or `/log file`): show the items under **To file** as they
  would appear in the tracker (title, description from the text and Done
  when, team or project, labels). After the owner says yes, create them
  with the Linear or Atlassian connector (MCP server) or the tracker's CLI,
  whichever this session has. Replace each local line with the ticket key
  and move it to **Filed**. If no connector is available, say so and leave
  them in **To file**.
- If the settings say `log straight to the tracker: yes`, skip the local
  step and create the ticket at once, still in the owner's words.
- Never change, close, comment on or reassign someone else's ticket
  unless the owner asks for that ticket by name.

## Rules

- Never delete a line. Done and dropped items are the record.
- Never put secrets, passwords, keys or personal data in a list. Follow the
  project's own rules on what may be written into the repo.
- A list reaches the owner's phone and cloud sessions only once it is
  committed and pushed. Follow the project's rules on who commits.
