---
name: next
description: Show what to work on next from the backlog, and work one item at a time when the owner picks it, on the model of their choice. Use when the owner says "next", "what's next", "what's on the list", "pick something off the list", or "/next BF-3 on sonnet". For working through ready items while the owner is away, use the away skill instead. Arg: a list or area name, "all", "ready", or an item id (optionally "on <model>").
---

# next — pick the next thing off the list

Part of the backlog kit (manual in `.backlog/MANUAL.md`). The `log` skill
describes a list's shape. This skill reads it back, small enough to choose
from, and works one item at a time with the owner there.

Read the **Backlog** section of the project's `AGENTS.md` (or `CLAUDE.md`)
first; it says where lists live and wins over anything here.

## Which list

- A list or area named, or the area this session is working in: that list.
- `all`: every list in the repo (`find . -name BACKLOG.md -not -path
  "*/node_modules/*" -not -path "./.backlog/*"`).
- `ready`: every open item marked `ready`, across the repo.
- Nothing named and no area clear: `all`.
- A project kept in Linear or Jira: its open tickets assigned to the owner,
  through the connector, as well as anything local under **To file**.

## Showing it

At most five items: **Now** first, then **Soon**, then **Someday**, and
`ready` items first within each. For each, one line: the id, the kind, the
text, how long it would take in minutes or hours, and the model it would
get. Under them, how many more open items there are, so nothing hides.

End with one line: the item to start, and why.

## Working an item

When the owner picks one, or says "go":

1. **Model.** If the owner named one ("BF-3 on sonnet") or the item has a
   tag, hand the item to a helper agent on that model and supervise it
   (see the `away` skill for the brief). Otherwise do it in this session.
2. Read the area's status file or README, and anything the item names,
   before changing anything.
3. Do only that item. Anything new that comes up gets logged with `log`.
4. Run the project's checks.
5. Mark it done (see `log`). If the change alters how something works, add
   a line to the area's status file.
6. Say what now works and how to see it, then show the next item.

If the item turns out bigger than its line said, or needs a choice only the
owner can make, stop, say so in one line, and leave it open with a note in
brackets after its text.
