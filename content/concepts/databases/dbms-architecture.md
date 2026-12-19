---
id: dbms-architecture
title: DBMS Architecture
subject: databases
level: foundation
type: theory
prerequisites: [what-is-dbms]
related: [levels-of-abstraction, data-models, acid-properties]
tags: [interview]
syllabus: [UDSII-002]
unit: 1
lectures: 1
status: draft
sources:
  - "Coronel, Morris & Rob, Database Systems: Design, Implementation, and Management, 9th ed., Ch. 1 (1.7.1–1.7.2)"
  - "Silberschatz, Korth & Sudarshan, Database System Concepts, 7th ed., Ch. 1 (1.6–1.8)"
  - "Elmasri & Navathe, Fundamentals of Database Systems, 7th ed., Ch. 2 (2.4–2.5)"
---

## Hook

It is 10:00 a.m., Tatkal booking opens on IRCTC, and lakhs of people tap "Book" at the same second. In under a minute, seats are given out, no seat is sold twice, and money is taken correctly.

What made that possible? Not one program, but a whole **system**: phones and servers, the DBMS software, the people who set it up and look after it, the rules they follow, and the data itself. This lecture opens up that system and shows what is inside.

## Explained

### Q1. Explain the components of a database system environment. ⭐

==A database system is made of five components that work together: hardware, software, people, procedures and data.==

> [!card] server · Hardware
> Servers, disks, network, and users' phones and computers.

> [!card] app-window · Software
> The operating system, the DBMS (MySQL, Oracle) and the apps people use.

> [!card] users · People
> Everyone who designs, runs or uses the system.

> [!card] clipboard-list · Procedures
> Written rules, such as "back up every night at 2 a.m."

> [!card] database · Data
> The stored facts, plus metadata: data about the data (table names, column types).

- ==**Hardware**== is the physical equipment; ==**software**== tells it what to do.
- ==**People**== and ==**procedures**== are often forgotten, but without a backup rule even a perfect DBMS can lose a year of records.
- ==**Data**== is what the whole system exists to protect.

Everyday example: in your college fee system, the hardware is the office server and your phone, the software is the fee portal and MySQL, the people are the IT staff and you, a procedure is "close fee entry on the 15th", and the data is every student's fee record.

### Q2. Who are the users of a database system? Explain the role of the DBA. ⭐

==Different people use a database system in different ways, from designing it to simply using an app.==

| Person | What they do | College example |
|---|---|---|
| ==**System administrator**== | Looks after hardware, operating system, network | IT staff who keep the server running |
| ==**Database administrator (DBA)**== | Controls the database: structure, security, backup, speed | Creates logins, takes nightly backups |
| ==**Database designer**== | Decides what tables and columns are needed | Plans the student and fee tables |
| ==**Programmers**== | Write the applications | Build the fee portal |
| ==**End users**== | Use the apps for their work | Students, clerks, the principal |

**End users** are of two kinds: **naive users** only click ready-made screens (a student paying fees); **sophisticated users** write their own queries (an analyst using SQL).

```mermaid
flowchart TB
  accTitle: People around a database system
  accDescr: The database is at the centre. The DBA controls it, the designer plans it, programmers build apps on it, and end users reach it through those apps.
  DBA[DBA: controls and protects] --> DB[(Database)]
  DES[Designer: plans tables] --> DB
  PRG[Programmers: build apps] --> APP[Fee portal]
  APP --> DB
  EU[End users: students, clerks] --> APP
```

### Q3. Explain the overall architecture of a DBMS. ⭐

==A DBMS has two main parts, the query processor and the storage manager, working above the data stored on disk.==

- ==**Query processor:** understands your request== and plans how to answer it.
  - **DDL interpreter:** handles structure commands, such as creating a table.
  - **DML compiler:** handles data commands, such as searching or adding rows, and picks a fast plan.
  - **Query evaluation engine:** carries out the plan.
- ==**Storage manager:** fetches and saves the data== safely.
  - Checks permissions, keeps transactions correct, manages disk space and memory.
- ==**Disk:** holds the data files==, the **data dictionary** (metadata) and **indexes** (like a book's index, to find rows fast).

Everyday example: when you check your result on the college portal, the query processor turns "show my marks" into a plan, the storage manager checks you may see only your own marks and fetches them, and the answer comes back to your screen.

```mermaid
flowchart TB
  accTitle: Internal structure of a DBMS
  accDescr: Users and applications send requests to the query processor, which has the DDL interpreter, DML compiler and query evaluation engine. It passes work to the storage manager, which checks permissions and reads or writes the disk. The disk holds data files, the data dictionary and indexes.
  U[Users and apps] --> Q[Query processor<br/>DDL interpreter, DML compiler,<br/>query evaluation engine]
  Q --> S[Storage manager<br/>permissions, transactions,<br/>file and memory managers]
  S --> D[(Disk<br/>data files, data dictionary, indexes)]
```

## Quick quiz

### Q4. What is three-tier architecture?

The user's browser or app (**client tier**) talks to an **application server** (middle tier), and only the application server talks to the **database** (data tier). Almost every web and mobile app works this way, including the IRCTC app. It is safer than letting every phone connect to the database directly.

## Summary

- Five components: hardware, software, people, procedures, data.
- The DBA controls the database: structure, security, backup and speed.
- End users are naive (click screens) or sophisticated (write queries).
- DBMS = query processor (understands and plans) + storage manager (fetches and saves) + disk.
- The data dictionary stores metadata: data about the data.
- Mistake to avoid: mixing up the DBA and the designer. The designer plans the tables; the DBA runs the database every day.
