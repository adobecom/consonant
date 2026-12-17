# Exceptions and hotfixes: ship it, record it, come back to it

Proposed 2026-12-10 by the owner. Not agreed with Milo core yet. Applies to acom.

## The question

The files a page loads are built from a contract and say "Do not edit." It is 2 a.m., a button is
broken on a live page, and someone has to fix it now. What happens?

## The answer

**Fix the live file. Nobody waits for a contract.** Then the fix goes back to its source, so the
next build keeps it.

1. **Ship the fix** in the built file, through Milo's normal hotfix process.
2. **Record it.** Add an entry to the contract's `drift` list: what changed, why, and a `decision`
   with the person who answers it. If the reason needs more than a few lines, write an architecture
   decision record (ADR) in this folder. The entry names the record, and the record names the
   contract and the entry's id.
3. **It is locked.** A recorded exception is allowed. It stays in place, and checks stop asking
   about it, until someone decides otherwise.
4. **A ticket opens** for the person named in the decision.
5. **They answer.** "Keep it" updates the contract, and the next build produces the fix by itself.
   "Undo it" removes the exception. Either way the answer, the date and the name stay in the
   contract, and the ticket closes.

A rushed launch works the same way: ship, record the exception, answer it after.

## What exists today, and what doesn't

| Step | Today |
|---|---|
| Record a difference with a question, a decider and a recommendation | Works: `drift` and `decision` in every `*.defs.json`; `acom/scripts/decisions.mjs` writes the list for each decider |
| Contract and ADR point at each other | Not built. ADRs are written here by hand; no field links them |
| Catch a hand edit to a built file before a build overwrites it | Works since 2026-12-17: the build fingerprints what it writes into `acom/milo/` and stops on a hand edit, showing the diff (`acom/scripts/milo-guard.mjs`). `ACOM_OVERWRITE_HAND_EDITS=1` overwrites once the edit is recorded |
| Open the ticket and write the answer back | Not built (backlog C2-43) |

On 2026-12-10 the contracts hold 118 recorded differences. 47 need a person to decide and 35 of
those are waiting, so sending questions to the right person matters as much as recording them.

## Why

A rule that can't bend gets skipped, and a skipped rule leaves no trace. Recording the exception
keeps the speed and keeps the reason.
