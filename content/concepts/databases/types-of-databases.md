---
id: types-of-databases
title: Types of Databases
subject: databases
level: foundation
type: theory
prerequisites: [what-is-dbms]
related: [nosql-databases, data-warehouse, dbms-architecture]
tags: [interview]
syllabus: [UDSII-002]
unit: 1
lectures: 1
status: draft
sources:
  - "Coronel, Morris & Rob, Database Systems: Design, Implementation, and Management, 9th ed., Ch. 1 (1.3.2)"
  - "Silberschatz, Korth & Sudarshan, Database System Concepts, 7th ed., Ch. 8 (8.1), Ch. 11 (11.2–11.3), Ch. 20 (20.2)"
---

## Hook

Your phone's **contacts app**, the **IRCTC** booking system and the **principal's year-end report** all use databases. But they are very different. Contacts serve one person on one phone. IRCTC serves lakhs of people at the same second from servers across India. The principal's report records nothing new; it only summarises years of old results.

So "database" is not one thing. We describe each database by asking four questions: **how many users, where is the data, what is it used for, and how structured is the data?**

## Explained

### Q1. Explain the types of databases based on number of users and location. ⭐

==Databases are classified by how many people use them at once, and by where the data is kept.==

**By number of users**

- ==**Single-user:** one user at a time==. On a personal computer it is called a **desktop database** (a shop's billing software on one laptop).
- ==**Multiuser:** many users at once==.
  - ==**Workgroup:** a small group==, usually fewer than 50 (one department).
  - ==**Enterprise:** the whole organisation==, often thousands (a bank's core banking system).

**By location**

- ==**Centralised:** all data at one site==. Easy to manage, but if that site fails, everyone stops.
- ==**Distributed:** data spread across several connected sites==, yet seen as one database (IRCTC, with servers in several cities). A **cloud database** runs on a provider's servers (AWS, Azure, Google Cloud) and is rented, not bought.

```mermaid
flowchart LR
  accTitle: Centralised versus distributed database
  accDescr: In a centralised database, users in Mumbai, Pune and Delhi all connect to one site. In a distributed database, each city has its own site, and the sites are connected so users see one database.
  subgraph Centralised
    U1[Mumbai] --> C[(One site)]
    U2[Pune] --> C
    U3[Delhi] --> C
  end
  subgraph Distributed
    S1[(Mumbai site)] --- S2[(Delhi site)]
    S2 --- S3[(Chennai site)]
    S1 --- S3
  end
```

### Q2. Differentiate between operational and analytical databases. ⭐

==An operational database records day-to-day work as it happens; an analytical database stores past data for reports and decisions.==

| Point | Operational database | Analytical database |
|---|---|---|
| ==Purpose== | Record daily transactions | Reports and decisions |
| ==Example== | A UPI payment, a seat booking | "Which city's sales grew fastest in 3 years?" |
| ==Work done== | Many small reads and writes every second | Few, large reads of history |
| ==Data== | Current | Historical, collected over years |
| ==Other name== | OLTP (online transaction processing) | OLAP (online analytical processing); a **data warehouse** |

Everyday example: when you pay by UPI, the bank's operational database records it in seconds. Every night, the day's payments are copied to an analytical database, so next morning's reports never slow down your payments.

```flow
smartphone: UPI payment -> database: Operational DB -> moon: Nightly copy -> bar-chart-3: Analytical DB reports
```

### Q3. Explain the types of databases based on structure of data. ⭐

==Data can be fully structured, partly structured or have no fixed structure at all.==

| Type | Meaning | Example | Stored in |
|---|---|---|---|
| ==**Structured**== | Fits fixed rows and columns | A marks table | Relational DBMS (MySQL, Oracle) |
| ==**Semi-structured**== | Has some structure, but no fixed columns | JSON or XML; a phone has fields like RAM, a saree has fabric | NoSQL DBMS (MongoDB) |
| ==**Unstructured**== | No predefined format | Photos, videos, PDFs, voice notes | File or object stores, NoSQL |

Everyday example: on a shopping site, the order table is structured, each product's details are semi-structured, and the product photos are unstructured, all in the same app.

```mermaid
flowchart LR
  accTitle: Three kinds of data in one shopping app
  accDescr: A shopping app holds structured order rows, semi-structured product details in JSON, and unstructured product photos.
  A[Shopping app] --> S[Structured<br/>order rows]
  A --> M[Semi-structured<br/>product details in JSON]
  A --> U[Unstructured<br/>product photos]
```

## Quick quiz

### Q4. Your college ERP is used by all departments, stored on one server in the college, and records admissions and fees daily. Classify it.

**Multiuser (enterprise)** by users, because the whole college uses it; **centralised** by location, because it sits on one server; **operational** by usage, because it records daily work; and **structured**, because its data fits tables. One database gets a type on every question.

## Summary

- Four ways to classify: number of users, location, usage, structure of data.
- Users: single-user (desktop) or multiuser (workgroup < 50, enterprise).
- Location: centralised (one site), distributed (many sites seen as one), cloud (rented).
- Usage: operational = OLTP, daily work; analytical = OLAP, history and reports (data warehouse).
- Structure: structured (tables), semi-structured (JSON, XML), unstructured (photos, video).
- Mistake to avoid: giving a database only one type. Every database has a type on each of the four questions.
