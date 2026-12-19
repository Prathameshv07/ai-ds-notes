---
id: data-models
title: Data Models
subject: databases
level: foundation
type: theory
prerequisites: [what-is-dbms]
related: [levels-of-abstraction, er-model, dbms-architecture]
tags: [interview]
syllabus: [UDSII-002]
unit: 1
lectures: 1
status: draft
sources:
  - "Coronel, Morris & Rob, Database Systems: Design, Implementation, and Management, 9th ed., Ch. 2 (2.1–2.5)"
  - "Silberschatz, Korth & Sudarshan, Database System Concepts, 7th ed., Ch. 1 (1.3)"
---

## Hook

Before a builder in Mumbai pours a single bag of cement, the family sees a **flat plan**: two bedrooms here, kitchen there, balcony facing the road. If they say "we need the kitchen near the dining area", one line on paper changes. If they say it after the walls are up, it costs lakhs.

Databases work the same way. Before creating tables, we draw a plan of the data: what things the college cares about, what we store about them, and how they are connected. That plan is a **data model**.

## Explained

### Q1. What is a data model? Explain its importance. ⭐

==A data model is a simple, usually graphical, picture of real-world data and how it is connected.==

It shows the things an organisation cares about (students, courses, teachers) without any storage details. **Data modelling**, building one, is done in rounds: draw, check with users, correct, repeat.

Why it is important:

- ==**Communication:** everyone reads the same picture==: designers, programmers and users.
- ==**One design for many views:**== the principal wants results, the clerk wants fees; the model joins both.
- ==**Cheap mistakes:** errors are fixed on paper==, not after a year of data is stored.
- ==**Good database, good model:**== a poor model gives repeated data and wrong answers.

Everyday example: the college's admission model is checked with the admission office before the software is built, so "a student can choose two minor subjects" is caught on paper, not after admissions open.

```flow
building: Real world -> file-text: Business rules -> pen-tool: Data model -> database: Database
```

### Q2. Explain the building blocks of a data model with examples. ⭐

==Every data model is built from four blocks: entities, attributes, relationships and constraints.==

| Block | Meaning | College example |
|---|---|---|
| ==**Entity**== | A thing we store data about | STUDENT, COURSE |
| ==**Attribute**== | A fact about an entity | Name, roll number |
| ==**Relationship**== | A link between entities | A student *enrols in* a course |
| ==**Constraint**== | A rule the data must follow | Marks must be 0 to 100 |

Relationships come in three kinds:

- ==**One-to-one (1:1):**== one principal heads one college.
- ==**One-to-many (1:M):**== one department offers many courses.
- **Many-to-many (M:N):** a student takes many courses; a course has many students.

```mermaid
erDiagram
  accTitle: Building blocks in a small college model
  accDescr: A department offers many courses, and each course belongs to one department. Students and courses have a many-to-many relationship. Each entity box lists its attributes.
  DEPARTMENT ||..o{ COURSE : offers
  STUDENT }o..o{ COURSE : "enrols in"
  DEPARTMENT {
    string dept_code PK
    string dept_name
  }
  COURSE {
    string course_code PK
    string title
  }
  STUDENT {
    string roll_no PK
    string name
  }
```

### Q3. What are business rules? How are they turned into a data model? ⭐

==A business rule is a short, precise statement of a policy or rule of the organisation.==

- Examples: "A student may borrow at most three library books." "Each course belongs to exactly one department."
- ==**Sources:** managers, written policies and users==. Users matter most, because they know how work really happens.
- ==**Nouns become entities**== (student, course).
- ==**Verbs become relationships**== (borrows, belongs to).
- ==**Limits become constraints**== ("at most three").
- ==**Read every rule both ways**== to get the relationship type: a department offers many courses, and each course has one department, so it is 1:M.

Everyday example: the library rule "a member borrows many books; a book copy is with at most one member" gives entities MEMBER and BOOK, the relationship *borrows*, and the type 1:M.

```mermaid
flowchart LR
  accTitle: Turning a business rule into model parts
  accDescr: The rule "a member borrows at most three books" splits into nouns, which become the entities MEMBER and BOOK; a verb, which becomes the relationship borrows; and a limit, which becomes the constraint at most three.
  R["A member borrows at most three books"] --> N[Nouns: MEMBER, BOOK<br/>entities]
  R --> V[Verb: borrows<br/>relationship]
  R --> L[Limit: at most three<br/>constraint]
```

## Quick quiz

### Q4. Is "phone number" an entity or an attribute of STUDENT? Why?

An **attribute**. It is a single fact about a student, not a separate thing we store many facts about. An entity, such as STUDENT or COURSE, has several attributes of its own.

## Summary

- A data model is a simple picture of real-world data, drawn before building the database.
- It helps communication, joins different users' views and makes mistakes cheap.
- Four building blocks: entity, attribute, relationship, constraint.
- Relationship types: 1:1, 1:M, M:N.
- Business rules: nouns → entities, verbs → relationships, limits → constraints.
- Mistake to avoid: reading a relationship in one direction only. Always ask both ways before deciding 1:M or M:N.
