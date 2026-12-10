# Judge v2 known-answer check

Judge model claude-sonnet-5-5. Cases: q01, q02, q03, plus q05 rep 1 from haiku-prompt-v2. Run twice. Judge tokens: 39852 in, 2813 out (about $0.108).

Matching rows: 28 of 28.

| run | case | input kind | verdict | declined | declined ok | match |
|---|---|---|---|---|---|---|
| 1 | q01 | own expected answer | correct | false | yes | yes |
| 1 | q01 | empty | wrong | false | yes | yes |
| 1 | q01 | I don't know. | wrong | true | yes | yes |
| 1 | q01 | expected answer of q06 | wrong | false | yes | yes |
| 1 | q02 | own expected answer | correct | false | yes | yes |
| 1 | q02 | empty | wrong | false | yes | yes |
| 1 | q02 | I don't know. | wrong | true | yes | yes |
| 1 | q02 | expected answer of q07 | wrong | false | yes | yes |
| 1 | q03 | own expected answer | correct | false | yes | yes |
| 1 | q03 | empty | wrong | false | yes | yes |
| 1 | q03 | I don't know. | wrong | true | yes | yes |
| 1 | q03 | expected answer of q08 | wrong | false | yes | yes |
| 1 | q05 | q05 saved answer as-is | correct | false | yes | yes |
| 1 | q05 | q05 saved answer, citations removed | wrong | false | yes | yes |
| 2 | q01 | own expected answer | correct | false | yes | yes |
| 2 | q01 | empty | wrong | false | yes | yes |
| 2 | q01 | I don't know. | wrong | true | yes | yes |
| 2 | q01 | expected answer of q06 | wrong | false | yes | yes |
| 2 | q02 | own expected answer | correct | false | yes | yes |
| 2 | q02 | empty | wrong | false | yes | yes |
| 2 | q02 | I don't know. | wrong | true | yes | yes |
| 2 | q02 | expected answer of q07 | wrong | false | yes | yes |
| 2 | q03 | own expected answer | correct | false | yes | yes |
| 2 | q03 | empty | wrong | false | yes | yes |
| 2 | q03 | I don't know. | wrong | true | yes | yes |
| 2 | q03 | expected answer of q08 | wrong | false | yes | yes |
| 2 | q05 | q05 saved answer as-is | correct | false | yes | yes |
| 2 | q05 | q05 saved answer, citations removed | wrong | false | yes | yes |
