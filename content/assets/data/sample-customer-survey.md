# Data card: sample customer survey

**File:** `sample-customer-survey.csv` · **Rows:** 12 responses · **Columns:** 5 · **Size:** under 1 KB
**Download:** [sample-customer-survey.csv](https://raw.githubusercontent.com/Prathameshv07/ai-ds-notes/main/content/assets/data/sample-customer-survey.csv) (right-click → *Save link as…*); save it as `customer_survey.csv` in your notebook folder.

## What it is

A small, made-up set of answers to a four-question customer survey at two Sahyadri Mart stores in Pune, laid out like a Google Forms export (a timestamp column, then one column per question). It is for students who have not yet collected responses with their own form, and for checking the steps of the data collection practical. The timestamps are illustrative; the practical never converts them.

## Columns

| Column | Type after loading | Meaning |
|---|---|---|
| `Timestamp` | text | When the response was submitted |
| `Which store do you visit?` | text | S04 Pune or S05 Pune |
| `How often do you shop?` | text | Daily, Weekly, Fortnightly or Monthly |
| `Rate our service (1-5)` | integer | 1 (poor) to 5 (excellent) |
| `Monthly spend (Rs)` | decimal | Typed with thousands commas, e.g. "3,200"; **one answer is blank** |

Load with `pd.read_csv("customer_survey.csv", thousands=",")`, so "3,200" becomes the number 3200.

## How it was made

Typed by hand for this site: 12 responses (7 from S04, 5 from S05), with one skipped spend answer so students meet a missing value. It describes no real customer.

## Licence

Synthetic data created for this site. Licensed CC BY-NC-SA 4.0, like the notes.

## Used by

| Note | Subject | Practical |
|---|---|---|
| [[data-collection-practical]] | data-analysis | ABA (UDSVI-006) Unit 1, practical 1 |
