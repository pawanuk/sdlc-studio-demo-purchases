# Discovery notes: purchase approvals (synthetic)

**Raw request (Operations lead):** "Let department managers approve purchases, and show Finance who approved each one."

## Questions asked before writing criteria
| # | Question | Product owner's answer |
|---|---|---|
| Q1 | Who can approve? | Managers, for their own department only, up to £5,000. Above that is out of scope for this slice. |
| Q2 | Can a requester approve their own request? | No. |
| Q3 | What happens if a manager retries after the first response is lost (timeout, double click, client retry)? | Same outcome as the first time, and Finance must still see **one** approval event. |
| Q4 | Can an approved or rejected request change again? | No, a decision is final in this slice. |
| Q5 | What does Finance need to see? | Every decision on a request: what, who, when. |
| Q6 | What about two managers approving at the same moment? | Not expected (one manager per department today). Note it as not covered. |
