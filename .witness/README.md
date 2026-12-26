# witness (vendored)

The mutation gate from [sjgant80-hub/witness](https://github.com/sjgant80-hub/witness), vendored here
as a single self-contained kernel so this repository's gate runs with no install and no network.

    node .witness/witness.mjs mutate kernel.mjs --test "node --test kernel.test.mjs"

It mutates the kernel one operator at a time and reruns the tests. A mutant that survives is a line
the tests do not actually pin. Survivors are exempt only with a written reason in
`witness.baseline.json`, and the gate refuses an exemption whose signature does not match exactly.

MIT, as the original.
