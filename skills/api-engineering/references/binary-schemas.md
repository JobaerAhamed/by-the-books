# A Protobuf, gRPC or Avro schema is changing

During a rollout old readers meet new data and new readers meet old data. Stored and queued messages extend that overlap for years. Judge a change with a reader and a writer built from different versions.

Keep a registry of released schemas and check new ones against it. Do not use a language's own object serialization, such as pickle, for data that is stored or crosses services.

## Protobuf

**The number is the field.** Names are absent from the binary form. Renumbering deletes one field and adds another, so tidying numbers into sequence is never cosmetic.

What a reused number does depends on the encoding:

- **Different wire type,** such as a string replaced by an integer. Readers typically treat the value as unknown, so the field looks missing or default. The data is lost quietly.
- **Same wire type,** such as one string replaced by another. The reader accepts the value and files it under the wrong meaning. This is worse, because it looks valid.

Rules that follow:

- Deleting: reserve the number, and the name too, since JSON and text forms use names.
- `int32`, `uint32`, `int64`, `uint64` and `bool` interchange on the wire, but the value is converted to the reader's type: a narrower reader truncates it, a negative number read as unsigned becomes a large positive one, and `bool` keeps only zero or nonzero. The zigzag types (`sint32`, `sint64`) are not compatible with them.
- Do not add or remove `required` in older syntax. A reader that requires the field rejects the whole message.
- Do not move existing fields into an existing `oneof`. Setting one member clears the others.
- Without explicit presence, a scalar set to zero looks unset. Where the difference matters, especially in updates, give the field explicit presence (`optional` in proto3).
- Renaming keeps the binary form but breaks generated source and can break JSON.
- Give enums a zero value meaning unspecified. An unknown value may surface as a number or a special case depending on language and syntax, so handle it instead of falling into the first branch.

**Unknown fields.** Binary parse and serialize keeps them in many runtimes but not all, so verify the one in use. They disappear when code converts through JSON or copies field by field into a new message. A proxy or enrichment service that does this erases a newer producer's data. Mutate the parsed message or use whole-message copies.

**The JSON form is stricter.** Its parsers reject unknown fields by default, so a newly added field makes an old JSON reader fail. Deploy the schema to every JSON reader, or have them ignore unknown fields, before anyone writes the field. Before removing one, stop writing it and let stored JSON that holds it expire.

gRPC adds its own surface: package, service and method names form the call path, so renaming them breaks callers even if messages match. Adding a method preserves existing wire calls, but check generated server interfaces and deploy supporting servers before clients depend on the new method. Define how clients handle an older server that does not implement it. Changing unary to streaming breaks callers.

## Avro

Fields are matched by name, using both the writer's and the reader's schema. The reader must obtain the writer's schema, from the file header or a registry ID.

- Add a field with a default, or new readers fail on old data.
- Remove only a field that had a default, or old readers fail on new data.
- Rename through an alias on the reader, after confirming that the reader's library applies aliases, which the specification leaves optional. Readers without the alias see a missing field.
- A new enum symbol fails in an old reader whose enum has no default. Upgrade readers first.

| Compatibility | Means | Upgrade first |
| --- | --- | --- |
| Backward | New readers accept old data | Consumers |
| Forward | Old readers accept new data | Producers, then consumers once no old data is left for them to read |
| Full | Both | Either |

For retained data, check against every version still stored, not only the previous one. A chain can be compatible step by step and still fail end to end.

## When reshaping is free

No deployed reader or writer, no stored or queued message, and no generated code outside the repository. Prove all three. Otherwise add a new field, write both during the move and have new readers fall back to the old one. Delete the old field, reserving its number and name, only when no deployed reader uses it, no deployed writer sets it alone, and no stored or queued message holds a value only there.

Verify in both directions: decode new bytes with the released reader and old bytes with the new one. Pass a message with an added field through every intermediary and confirm it survives. Confirm the pipeline rejects a reused number.
