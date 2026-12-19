---
id: what-is-dbms
title: What is a DBMS?
subject: databases
level: foundation
type: theory
prerequisites: []
related: [types-of-databases, dbms-architecture, data-models, levels-of-abstraction]
tags: [interview]
syllabus: [UDSII-002]
unit: 1
lectures: 1
status: draft
sources:
  - "Silberschatz, Korth & Sudarshan, Database System Concepts, 7th ed., Ch. 1 (1.1–1.2)"
  - "Coronel, Morris & Rob, Database Systems: Design, Implementation, and Management, 9th ed., Ch. 1 (1.2–1.3, 1.5–1.7)"
  - "Elmasri & Navathe, Fundamentals of Database Systems, 7th ed., Ch. 1 (1.3, 1.6)"
---

## Hook

Your college has three offices. Admission keeps student details in one Excel file, the exam cell in another, the library in a third. You change your phone number at the admission office. A month later, the exam cell sends your hall-ticket message to the **old** number.

Nobody made a mistake. The problem is the setup: the same fact sits in three places and nothing keeps them in step. A **DBMS** exists to fix exactly this, and every app you use, from UPI to IRCTC, runs on one.

## Explained

### Q1. What is a DBMS? Explain its role. ⭐

==A DBMS (database management system) is software that stores data in one shared place and controls how it is defined, used, updated and protected.==

- **Data** = raw facts (Asha, 85). **Database** = an organised collection of related data (all student records). **DBMS** = the software that manages it (MySQL, Oracle, MongoDB).

Its role, the jobs it does:

1. ==**Define** the structure of the data== (tables, columns, rules).
2. ==**Store, retrieve and update** data== through a query language such as SQL.
3. ==**Enforce rules**== such as "marks must be 0 to 100", for every app.
4. ==**Control shared access**==, so many users can work at once without clashing.
5. ==**Secure** the data==: each user sees only what they should.
6. ==**Back up and recover**== after a failure.

Everyday example: the college portal, the exam cell and the library all ask one DBMS for your record, so your new phone number is changed once and seen everywhere.

```mermaid
flowchart LR
  accTitle: A DBMS between apps and the database
  accDescr: The admission, exam and library apps all go through one DBMS, which reads and writes one shared database.
  A[Admission app] --> D[DBMS]
  E[Exam app] --> D
  L[Library app] --> D
  D --> S[(One shared database)]
```

### Q2. Explain the drawbacks of a file processing system. ⭐

==In a file processing system each department keeps its own files and programs, which causes these problems:==

- ==**Redundancy and inconsistency:**== the same data is stored many times, and copies start to disagree (the old phone number in the exam file).
- ==**Difficult data access:**== every new question, such as "fees pending and attendance below 75%", needs a new program.
- ==**Data isolation:**== data is scattered in different files and formats, so combining it is hard.
- ==**Integrity problems:**== rules like "marks 0 to 100" are buried inside programs and easy to break.
- ==**Atomicity and concurrent-access problems:**== a crash can leave half-finished work, and two people editing at once can overwrite each other.
- ==**Security problems:**== it is hard to let the library see names but not marks.

Everyday example: the three offices in the Hook show the first problem; the clerk who must combine three Excel sheets by hand shows the next two.

```mermaid
flowchart TB
  accTitle: File processing system
  accDescr: The admission, exam and library programs each keep their own separate file, so the same student data is stored three times.
  A[Admission program] --> F1[(admission file)]
  E[Exam program] --> F2[(exam file)]
  L[Library program] --> F3[(library file)]
```

### Q3. What are the advantages and disadvantages of a DBMS? ⭐

==A DBMS solves the problems of file processing, but it comes with costs.==

| Advantages | Disadvantages |
|---|---|
| ==Controlled redundancy==, consistent data | ==Cost== of software, hardware and trained staff |
| ==Easy data sharing== | ==Complexity== to set up and manage |
| ==Quick answers to new questions== with a query | Heavier than a simple file for a tiny, one-person job |
| Rules and security in one place | |
| ==Backup and recovery== | |

Everyday example: a bank cannot work without a DBMS, but a tea stall owner tracking 20 items alone on a phone is better off with a simple spreadsheet.

```flow
files: Many files -> database: One DBMS -> shield-check: Consistent, shared, safe data
```

## Quick quiz

### Q4. Is MySQL a database or a DBMS?

MySQL is a **DBMS**: the software. The college's student records stored in MySQL are the **database**. Mixing up the two is the most common mistake in this topic.

### Q5. What is the difference between data and information?

**Data** is raw facts, such as 72, 65, 81. **Information** is data processed so that it means something, such as "Asha scored 81, the highest in the class". A DBMS stores data so that it can quickly give us information.

## Summary

- DBMS = software that stores shared data and controls how it is defined, used and protected.
- Role: define, store and retrieve, enforce rules, control shared access, secure, back up.
- File processing drawbacks: redundancy and inconsistency, difficult access, isolation, integrity, atomicity, security.
- Advantages: consistent, shared, secure data; disadvantages: cost and complexity.
- Examples of DBMS: MySQL, PostgreSQL, Oracle, MongoDB.
- Mistake to avoid: calling MySQL "a database". MySQL is the DBMS; the data stored in it is the database.
