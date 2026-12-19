---
id: levels-of-abstraction
title: Levels of Data Abstraction
subject: databases
level: foundation
type: theory
prerequisites: [data-models]
related: [dbms-architecture, what-is-dbms]
tags: [interview]
syllabus: [UDSII-002]
unit: 1
lectures: 1
status: draft
sources:
  - "Silberschatz, Korth & Sudarshan, Database System Concepts, 7th ed., Ch. 1 (1.3)"
  - "Coronel, Morris & Rob, Database Systems: Design, Implementation, and Management, 9th ed., Ch. 2 (2.6)"
  - "Elmasri & Navathe, Fundamentals of Database Systems, 7th ed., Ch. 2 (2.1–2.2)"
---

## Hook

You pay ₹40 for chai with UPI. Your screen shows one line: **"₹40 paid to Raju Tea Stall"**. At the bank, staff see the same payment as rows in account and transaction tables. Deep inside the bank's data centre, engineers see it as bytes on disks spread across many servers.

Same payment, three very different views. You don't need to know about disks to pay for chai, and the engineers can replace a disk without your app changing. Hiding details this way, level by level, is called **data abstraction**.

## Explained

### Q1. What is data abstraction? Explain the three levels of data abstraction. ⭐

==Data abstraction means hiding the complex details of how data is stored, and showing each user only what they need.==

- ==**Physical level:** how data is actually stored== (files, disks, indexes). Seen by the DBMS and the DBA.
- ==**Logical level:** what data is stored and how it is related== (the tables and their links). Seen by designers and the DBA.
- ==**View level:** the part of the data one user group needs==. There are **many views**, one per group.

There is only **one** physical and **one** logical level, but **many** views. (Coronel's textbook calls these the external, conceptual/internal and physical models.)

Everyday example: in the college system, a student's view shows only their own marks, the accounts view shows only fees; both come from the same logical tables, stored once on the physical disks.

```mermaid
flowchart TB
  accTitle: Three levels of data abstraction
  accDescr: Three views at the top, for students, accounts and the library, all map to one logical level of tables, which maps to one physical level of files and disks.
  V1[Student view] --> L
  V2[Accounts view] --> L
  V3[Library view] --> L
  L[Logical level<br/>tables and links] --> P[Physical level<br/>files, indexes, disks]
```

### Q2. What is data independence? Explain its two types. ⭐

==Data independence means changing one level without having to change the level above it.==

- ==**Physical data independence:** change how data is stored== without changing the tables. Example: the college moves the database to a faster disk; every app keeps working.
- ==**Logical data independence:** change the tables== without changing users' views. Example: an `email` column is added to STUDENT; the fee screen, which never shows email, keeps working.
- Physical independence is easier to achieve than logical, because users and apps depend more on tables than on disks.

Everyday example: your bank upgrades its servers overnight, and the next morning your UPI app looks and works exactly the same. That is physical data independence.

```flow
hard-drive: New disk installed -> table: Tables unchanged -> smartphone: Apps keep working
```

### Q3. Differentiate between schema and instance. ⭐

==A schema is the design of the database; an instance is the data in it at one moment.==

> [!card] file-text · Schema
> Like a blank admission form: the fields and their types. Changes rarely.

> [!card] files · Instance
> Like today's pile of filled-in forms. Changes every time data is added or removed.

| Point | Schema | Instance |
|---|---|---|
| ==Meaning== | Structure, the design | Data stored at one moment |
| ==How often it changes== | Rarely | All the time |
| ==Example change== | Add a new column | Admit a new student |
| ==Also called== | Intension | Extension, or database state |

Each level has its own schema: one physical schema, one logical schema, and many view schemas (subschemas).

## Quick quiz

### Q4. A new student is admitted and her record is added. Has the schema changed or the instance?

The **instance**. Adding a row changes the data, not the design. The schema would change only if, say, a new column such as blood group were added to the STUDENT table.

## Summary

- Data abstraction hides storage details and shows each user only what they need.
- Three levels: physical (how stored), logical (what stored), view (what a user sees).
- One physical, one logical, many views.
- Physical independence: change storage, tables unchanged; logical independence: change tables, views unchanged.
- Schema = design (rarely changes); instance = data at one moment (changes all the time).
- Mistake to avoid: saying a new row changes the schema. Rows change the instance; only new columns or tables change the schema.
