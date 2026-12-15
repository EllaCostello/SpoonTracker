### This file will be an overview for myself to see what issues i have had during the process.

## First full test of my app after base functionality should work
I have made steps to check all parts work as intended, and will write my comments on the process as i go
The format is in a table (when viewing the markdown not as text)


| STEP | EXPECTED RESULT | ACTUAL RESULT | NOTES |
| --- | --- | --- | --- |
| Scroll to bottom and tap 'Load demo data', then tap it again | "Recent days" lists 7 days, newest first, with 6, 10, 9, 8, 14, 9, 11 used and the moods | same as expected | confirmation works as expected. |
| Look at the rows under "Add a task" | Go to school/work: "Spoons: about 4 (your average from 4 times)". Phone call: "about 5 (your average from 3 times)". Do laundry: still "about 3 (starting guess)", because it was only logged 2 times | same as expected | Correctly shows expected spoons IF more than 3 logs have that data |
| Add 'Go to school/work', 'Commute', 'Cook dinner', 'Phone call' and 'Do laundry' | "Expected by tonight: about 18 spoons used (you have 10)" and "That is 8 more than you have" | same as expected | the colour changes correctly and the forecast works. |
| Finish Go to school/work with 4 and Commute with 2 | The counter says 4 spoons left, green, "Plenty left" | same as expected | no notes |
| Finish Phone call with 9 | "-5 spoons left · Burnout zone" in red and "Used 15 of 10 (5 over)" | same as expected | no notes |
| Tap the ✕ next to Phone call | The counter goes back to 4 left (a removed task gives its spoons back) | same as expected | no notes |
| Press r in the Expo terminal | Everything is still there | same as expected | save works as intended |
| Scroll down and tap Delete all data twice, then add the same five tasks | Every row says "starting guess", the forecast says "about 15 spoons used" and "That is 5 more than you have" | same as expected | delete all the data works as expected. |

