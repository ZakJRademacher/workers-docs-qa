# Citation checker known-answer check

Model claude-sonnet-5-5. Cost about $0.019.

Matching rows: 8 of 8.

| id | kind | expected | got | reason |
|---|---|---|---|---|
| d4aab1a9-paraphrase | faithful paraphrase | supported | supported | The quote states each isolate can consume up to 128 MB of memory, including the JavaScript heap and WebAssembly allocations, which matches the claim. |
| 64e200a4-exact | exact quote | supported | supported | The quote states verbatim that there is no compressed size limit and only the uncompressed bundle size counts. |
| 1b08a455-changed-number | changed number | unsupported | unsupported | The quote gives 10 ms for the first column (Free), not 50 ms, so it contradicts the claim. |
| 64e200a4-uncovered | claim not covered by the quotes | unsupported | unsupported | The quote covers isolate memory (128 MB), not the uncompressed Worker size limit, so nothing about 64 MiB or either plan is stated. |
| 0494ee59-merged | claim merging two quotes | supported | supported | Quote 1 says requests to R2, KV and D1 are subrequests; quote 2 says each subrequest in a redirect chain counts against the limit, which covers the whole claim. |
| 1b08a455-two-part | two-part claim, one part quoted | partial | partial | The quote states that waiting on network requests does not count toward CPU time, but says nothing about the Free plan's 50 subrequests per invocation limit. |
| 1b08a455-table-row | table row supporting a plain sentence | supported | supported | The row 'CPU time per HTTP request \| 10 ms \| 5 min (default: 30 seconds)' shows 10 ms in the first value column, which is the Free plan column in the Workers limits table, so it matches the claim. |
| 1b08a455-opposite | opposite meaning | unsupported | unsupported | The quote says waiting on network requests such as fetch() calls does not count toward CPU time, which directly contradicts the claim. |
