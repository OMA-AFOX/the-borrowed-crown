# Progress

**Now:** the story is agreed in outline ([IDEA.md](IDEA.md)). The specification ([SPEC.md](SPEC.md)) has a first full pass, with Act 1 scene by scene. No game has been built beyond the title screen.

**Next**

1. Arthur reads the spec and says what he'd change.
2. Step 1 of the build order: one battle, to find out whether the timing is fun.

**Working on it**

- `node design/check.mjs` plays every fight and says if one is unfair. Change numbers in `design/data.mjs`, never in SPEC.md.
- `node design/tables.mjs` puts the numbers into SPEC.md. Run it after any change.
- Before building an act, plan it scene by scene in SPEC.md as Act 1 is, and check it with Arthur.
