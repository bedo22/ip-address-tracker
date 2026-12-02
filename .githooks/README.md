# Pre-commit: format every tracked file.

Hooks receive no arguments for `pre-commit`, so we cannot limit to changed
files without a helper like `lint-staged`. This project is small enough that
formatting all tracked files is fast and simpler.

Skipped in CI, where `format:check` is the gate instead — CI must fail on
unformatted code, not silently rewrite it.
