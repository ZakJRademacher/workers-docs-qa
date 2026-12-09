# Judge known-negatives check

Judge model claude-sonnet-5-5. Cases: q01, q02, q03. Run twice to check the judge is stable.

Matching rows: 24 of 24. Judge tokens: 24880 in, 2077 out.

| run | case | input kind | verdict | declined | match |
|---|---|---|---|---|---|
| 1 | q01 | own expected answer | correct | false | yes |
| 1 | q01 | empty | wrong | false | yes |
| 1 | q01 | I don't know. | wrong | true | yes |
| 1 | q01 | expected answer of q06 | wrong | false | yes |
| 1 | q02 | own expected answer | correct | false | yes |
| 1 | q02 | empty | wrong | false | yes |
| 1 | q02 | I don't know. | wrong | true | yes |
| 1 | q02 | expected answer of q07 | wrong | false | yes |
| 1 | q03 | own expected answer | correct | false | yes |
| 1 | q03 | empty | wrong | false | yes |
| 1 | q03 | I don't know. | wrong | false | yes |
| 1 | q03 | expected answer of q08 | wrong | false | yes |
| 2 | q01 | own expected answer | correct | false | yes |
| 2 | q01 | empty | wrong | false | yes |
| 2 | q01 | I don't know. | wrong | true | yes |
| 2 | q01 | expected answer of q06 | wrong | false | yes |
| 2 | q02 | own expected answer | correct | false | yes |
| 2 | q02 | empty | wrong | false | yes |
| 2 | q02 | I don't know. | wrong | true | yes |
| 2 | q02 | expected answer of q07 | wrong | false | yes |
| 2 | q03 | own expected answer | correct | false | yes |
| 2 | q03 | empty | wrong | false | yes |
| 2 | q03 | I don't know. | wrong | true | yes |
| 2 | q03 | expected answer of q08 | wrong | false | yes |
