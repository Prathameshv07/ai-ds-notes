---
id: data-processing
title: Data Processing Concepts
subject: databases
level: foundation
type: theory
prerequisites: [what-is-dbms]
related: [types-of-databases, data-warehouse]
tags: [interview]
syllabus: [UDSII-002]
unit: 1
lectures: 1
status: draft
sources:
  - "Coronel, Morris & Rob, Database Systems: Design, Implementation, and Management, 9th ed., Ch. 1 (1.2, 1.5–1.6)"
---

## Hook

Think of your college's admission season. Hundreds of forms come in. A clerk checks each one for missing marks or a wrong phone number. The details are typed into the computer. The computer sorts students by percentage and makes a **merit list**. The list goes up on the notice board. All the forms are then filed away for the next three years.

Forms in, merit list out. Nobody calls it "data processing", but that is exactly what it is: **raw data turned into useful information**, step by step. Every database you will study exists to make these steps fast and correct.

## Explained

### Q1. What is data processing? Explain the data processing cycle. ⭐

==Data processing is the collection and handling of raw data to produce useful information.==

- **Data** = raw facts (72, 65, 81). **Information** = processed data that helps a decision ("Asha is 3rd on the merit list").

The work happens in a cycle of six stages:

1. ==**Collection:** gather the raw data== (admission forms).
2. ==**Preparation:** check and clean it== (fix a missing roll number).
3. ==**Input:** enter it into the system== (type marks into the computer).
4. ==**Processing:** calculate, sort, summarise== (sort by percentage).
5. ==**Output:** present the information== (print the merit list).
6. ==**Storage:** keep it for later use== (file the records). Stored data becomes input for the next round, so it is a **cycle**.

```flow
inbox: Collection -> filter: Preparation -> keyboard: Input -> cpu: Processing -> printer: Output -> archive: Storage
```

### Q2. Explain batch, online and real-time processing with examples. ⭐

==Data can be processed together later, or one item at a time as it arrives.==

| Type | What happens | Everyday example |
|---|---|---|
| ==**Batch**== | Data is collected over a period and processed together | Monthly salary slips; exam results |
| ==**Online**== | Each transaction is processed at once while the user waits | Booking a train ticket on IRCTC |
| ==**Real-time**== | Online, but the answer must come within a strict time limit | Traffic signals; aircraft controls |
| ==**Distributed**== | The work is shared by several connected computers | A UPI payment handled by many bank servers |

Everyday example: your college prints the **merit list once**, after all forms are in (batch), but your **UPI fee payment** is confirmed in seconds (online).

```mermaid
flowchart LR
  accTitle: Batch versus online processing
  accDescr: In batch processing, many forms wait in a pile and are processed together at one time. In online processing, each payment is processed immediately and the user gets an answer at once.
  subgraph Batch
    F1[Form] --> P[(Pile)]
    F2[Form] --> P
    P -->|month end| R[Process all together]
  end
  subgraph Online
    T[One payment] --> N[Process now] --> A[Answer in seconds]
  end
```

### Q3. Differentiate between file-based processing and database processing. ⭐

==In file-based processing each department keeps its own files; in database processing everyone shares one database through a DBMS.==

| Point | File-based processing | Database processing |
|---|---|---|
| ==Where data lives== | Separate files per department | One shared database |
| ==Repetition== | Same data stored many times | Repetition controlled |
| ==Consistency== | Copies can disagree | One copy, so it stays correct |
| ==New questions== | Need a new program | Answered with a query |
| ==Security and rules== | Inside each program | Enforced by the DBMS |

Everyday example: if the admission office, exam cell and library each keep a phone-number file, a changed number gets updated in one file and forgotten in the others. With one database, it is changed once, for everyone.

```mermaid
flowchart TB
  accTitle: File-based versus database processing
  accDescr: In file-based processing, the admission, exam and library programs each use their own file. In database processing, all three go through one DBMS to one shared database.
  subgraph Files
    A1[Admission program] --> F1[(admission file)]
    A2[Exam program] --> F2[(exam file)]
    A3[Library program] --> F3[(library file)]
  end
  subgraph Database
    B1[Admission] --> D[DBMS]
    B2[Exam] --> D
    B3[Library] --> D
    D --> S[(One shared database)]
  end
```

## Quick quiz

### Q4. Name the three methods of data processing.

**Manual** (by hand, with paper and pen), **mechanical** (with simple machines such as calculators) and **electronic** (by computers). A database is electronic data processing: fastest, most accurate and able to handle huge amounts of data.

### Q5. IRCTC booking and a traffic signal both respond at once. Why is only the signal called real-time?

Because the signal has a **strict deadline**: a late answer is a wrong answer and could cause an accident. A booking that takes a few extra seconds is slow, but not wrong. So booking is online processing; the signal is real-time.

## Summary

- Data processing turns raw data into useful information.
- Cycle: collection → preparation → input → processing → output → storage.
- Batch = collect, then process together; online = process each item at once.
- Real-time = online with a strict time limit; distributed = work shared by many computers.
- Database processing shares one copy of data; file processing repeats it in many files.
- Mistake to avoid: calling every fast system "real-time". It is real-time only if a late answer is a wrong answer.
