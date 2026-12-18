# Current task

`CT-P22B0-SANDBOX-LIFECYCLE-001`: **COMPLETE pending ChatGPT review**.

The original candidate passed both 80-test regressions and the later Metal matrix. During
closeout, browser reproduction found that an old frame could erase the cancellation handle
for a reentrant resume. The generation ownership fix and expanded lifecycle spec pass 5/5
targeted tests. Revised Metal and matched screenshot verification passed. Both full
Chromium runs passed 82/82 in 23.9m and 25.0m, with zero retries on the same freeze.
ISSUE-021 remains OPEN. B1/P22-B integration remains outside this task.
