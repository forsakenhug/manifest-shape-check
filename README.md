# Manifest Shape Check

Separate "no export has a manifest" from "an export has a manifest with an invalid field". The input is a JSON snapshot of export names and metadata, not runnable plugin source.

```json
{"default":{"manifest":{"name":"example"}}}
```

```sh
node manifest-shape-check.mjs snapshot.json effects
node --test
```

The sample reports `default.manifest.type` as missing. The optional argument checks the expected type. Exit 0 means exactly one candidate matches this minimal shape, 1 means missing, invalid, or ambiguous, and 2 means invalid input. The report preserves the problems of each candidate.

Does not import plugins, resolve exports from source files, pick a runtime plugin, check compatibility, or validate the full host schema. Use an existing schema validator for deeper validation.
