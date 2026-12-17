// Fictional documents and their naming rules.
export default {
 "tax": {
  "games": [
   {
    "c": 0,
    "code": "STD",
    "name": "Studio"
   },
   {
    "c": 1,
    "code": "EC",
    "name": "Ember Coast"
   },
   {
    "c": 2,
    "code": "DW",
    "name": "Deepwell"
   },
   {
    "c": 3,
    "code": "CS",
    "name": "Closing Shift"
   }
  ],
  "departments": [
   {
    "c": 0,
    "code": "LEAD",
    "name": "Leadership"
   },
   {
    "c": 1,
    "code": "PROD",
    "name": "Production"
   },
   {
    "c": 2,
    "code": "DSGN",
    "name": "Design"
   },
   {
    "c": 3,
    "code": "ENGR",
    "name": "Engineering"
   },
   {
    "c": 4,
    "code": "ART",
    "name": "Art"
   },
   {
    "c": 5,
    "code": "UIUX",
    "name": "UI/UX"
   },
   {
    "c": 6,
    "code": "AUD",
    "name": "Audio"
   }
  ],
  "categories": [
   {
    "c": 0,
    "code": "PROC",
    "name": "Process"
   },
   {
    "c": 1,
    "code": "POL",
    "name": "Policy"
   },
   {
    "c": 2,
    "code": "TPL",
    "name": "Template"
   },
   {
    "c": 3,
    "code": "REF",
    "name": "Reference"
   },
   {
    "c": 4,
    "code": "BRF",
    "name": "Brief"
   }
  ]
 },
 "docs": [
  {
   "id": "doc-001",
   "category": "Policy",
   "createdDaysAgo": 160,
   "createdBy": null,
   "department": "Leadership",
   "game": "Studio",
   "link": "",
   "ownerId": "ceo",
   "pinned": true,
   "shortName": "",
   "status": "Approved",
   "summary": "How the studio works: the revenue-share model, working hours, meeting norms and who to ask. Read this first.",
   "tags": [
    "handbook",
    "onboarding"
   ],
   "title": "Studio Handbook",
   "updatedBy": null,
   "updatedDaysAgo": 12,
   "version": 3
  },
  {
   "id": "doc-002",
   "category": "Policy",
   "createdDaysAgo": 14,
   "createdBy": null,
   "department": "Leadership",
   "game": "Studio",
   "link": "",
   "ownerId": "ceo",
   "pinned": false,
   "shortName": "",
   "status": "In review",
   "summary": "First draft of the studio's California privacy notice, produced with the Legal Agent and awaiting a human read.",
   "tags": [
    "legal",
    "privacy",
    "ccpa"
   ],
   "title": "CCPA Privacy Notice",
   "updatedBy": null,
   "updatedDaysAgo": 2,
   "version": 1
  },
  {
   "id": "doc-003",
   "category": "Template",
   "createdDaysAgo": 300,
   "createdBy": null,
   "department": "Leadership",
   "game": "Studio",
   "link": "",
   "ownerId": "ceo",
   "pinned": false,
   "shortName": "",
   "status": "Approved",
   "summary": "Mutual NDA for contractors and partners. The current version expires on December 1, so renewal is tracked in the action feed.",
   "tags": [
    "legal",
    "nda"
   ],
   "title": "NDA Template",
   "updatedBy": null,
   "updatedDaysAgo": 40,
   "version": 2
  },
  {
   "id": "doc-004",
   "category": "Template",
   "createdDaysAgo": 220,
   "createdBy": null,
   "department": "Leadership",
   "game": "Studio",
   "link": "",
   "ownerId": "exec-001",
   "pinned": false,
   "shortName": "Rev-Share-Agreement",
   "status": "Approved",
   "summary": "Standard agreement for revenue-share members. Each member's percentage is recorded on their own signed copy.",
   "tags": [
    "legal",
    "revenue-share",
    "contracts"
   ],
   "title": "Revenue-Share Agreement Template",
   "updatedBy": null,
   "updatedDaysAgo": 25,
   "version": 4
  },
  {
   "id": "doc-005",
   "category": "Process",
   "createdDaysAgo": 120,
   "createdBy": null,
   "department": "Production",
   "game": "Studio",
   "link": "",
   "ownerId": "ceo",
   "pinned": false,
   "shortName": "",
   "status": "Approved",
   "summary": "The file-name convention used across the studio: title, department, document type, short name and version.",
   "tags": [
    "process",
    "naming"
   ],
   "title": "Document Naming and Versioning",
   "updatedBy": null,
   "updatedDaysAgo": 30,
   "version": 2
  },
  {
   "id": "doc-006",
   "category": "Template",
   "createdDaysAgo": 90,
   "createdBy": null,
   "department": "Production",
   "game": "Studio",
   "link": "",
   "ownerId": "ceo",
   "pinned": false,
   "shortName": "",
   "status": "Approved",
   "summary": "A one-page agenda and results sheet for the end-of-sprint review: committed versus completed, demos, risks.",
   "tags": [
    "sprint",
    "agile",
    "review"
   ],
   "title": "Sprint Review Template",
   "updatedBy": null,
   "updatedDaysAgo": 20,
   "version": 1
  },
  {
   "id": "doc-007",
   "category": "Process",
   "createdDaysAgo": 75,
   "createdBy": null,
   "department": "UI/UX",
   "game": "Studio",
   "link": "",
   "ownerId": "ux-003",
   "pinned": false,
   "shortName": "Social-Calendar",
   "status": "Approved",
   "summary": "How the monthly social calendar is drafted, reviewed and scheduled, and who signs off on each platform.",
   "tags": [
    "social",
    "marketing",
    "calendar"
   ],
   "title": "Social Media Calendar Workflow",
   "updatedBy": null,
   "updatedDaysAgo": 6,
   "version": 2
  },
  {
   "id": "doc-008",
   "category": "Reference",
   "createdDaysAgo": 60,
   "createdBy": null,
   "department": "UI/UX",
   "game": "Studio",
   "link": "",
   "ownerId": "ux-001",
   "pinned": false,
   "shortName": "",
   "status": "In review",
   "summary": "Logos, screenshots, a short studio bio and contact details for journalists and creators. Refresh pending.",
   "tags": [
    "press",
    "marketing"
   ],
   "title": "Press Kit",
   "updatedBy": null,
   "updatedDaysAgo": 5,
   "version": 2
  },
  {
   "id": "doc-009",
   "category": "Reference",
   "createdDaysAgo": 100,
   "createdBy": null,
   "department": "Audio",
   "game": "Studio",
   "link": "",
   "ownerId": "aud-001",
   "pinned": false,
   "shortName": "Audio-Style-Guide",
   "status": "Approved",
   "summary": "Loudness targets, naming for stems and the studio's sound palette, so every title mixes to the same bar.",
   "tags": [
    "audio",
    "mixing",
    "style"
   ],
   "title": "Audio Style and Mixing Guide",
   "updatedBy": null,
   "updatedDaysAgo": 18,
   "version": 1
  },
  {
   "id": "doc-010",
   "category": "Template",
   "createdDaysAgo": 18,
   "createdBy": null,
   "department": "Audio",
   "game": "Studio",
   "link": "",
   "ownerId": "aud-004",
   "pinned": false,
   "shortName": "Voice-Session-Brief",
   "status": "Draft",
   "summary": "A checklist for briefing voice talent: character notes, lines, reference reads, delivery format and deadlines.",
   "tags": [
    "audio",
    "voice",
    "casting"
   ],
   "title": "Voice Session Brief Template",
   "updatedBy": null,
   "updatedDaysAgo": 3,
   "version": 1
  },
  {
   "id": "doc-011",
   "category": "Reference",
   "createdDaysAgo": 210,
   "createdBy": null,
   "department": "Design",
   "game": "Ember Coast",
   "link": "",
   "ownerId": "des-001",
   "pinned": true,
   "shortName": "GDD",
   "status": "Approved",
   "summary": "The living design document for Ember Coast: the lantern mechanic, the hub town, enemy families and the Act 1 flow.",
   "tags": [
    "design",
    "gdd",
    "core-loop"
   ],
   "title": "Game Design Document",
   "updatedBy": null,
   "updatedDaysAgo": 4,
   "version": 5
  },
  {
   "id": "doc-012",
   "category": "Reference",
   "createdDaysAgo": 190,
   "createdBy": null,
   "department": "Art",
   "game": "Ember Coast",
   "link": "",
   "ownerId": "art-001",
   "pinned": true,
   "shortName": "",
   "status": "Approved",
   "summary": "Palette, light language and pixel-art rules for Ember Coast, with do and don't examples for contributors.",
   "tags": [
    "art",
    "style",
    "palette"
   ],
   "title": "Art Bible",
   "updatedBy": null,
   "updatedDaysAgo": 9,
   "version": 3
  },
  {
   "id": "doc-013",
   "category": "Process",
   "createdDaysAgo": 21,
   "createdBy": null,
   "department": "Engineering",
   "game": "Ember Coast",
   "link": "",
   "ownerId": "eng-001",
   "pinned": false,
   "shortName": "Vertical-Slice-Checklist",
   "status": "In review",
   "summary": "Everything that has to be true before the vertical-slice build goes to playtesters, in the order to check it.",
   "tags": [
    "build",
    "playtest",
    "release"
   ],
   "title": "Vertical Slice Build Checklist",
   "updatedBy": null,
   "updatedDaysAgo": 1,
   "version": 2
  },
  {
   "id": "doc-014",
   "category": "Brief",
   "createdDaysAgo": 10,
   "createdBy": null,
   "department": "Design",
   "game": "Ember Coast",
   "link": "",
   "ownerId": "des-001",
   "pinned": false,
   "shortName": "",
   "status": "Draft",
   "summary": "Who we invite, what we ask, and which metrics decide whether the boss fight needs tuning.",
   "tags": [
    "playtest",
    "research"
   ],
   "title": "Playtest Plan",
   "updatedBy": null,
   "updatedDaysAgo": 2,
   "version": 1
  },
  {
   "id": "doc-015",
   "category": "Brief",
   "createdDaysAgo": 35,
   "createdBy": null,
   "department": "Design",
   "game": "Deepwell",
   "link": "",
   "ownerId": "des-005",
   "pinned": false,
   "shortName": "",
   "status": "In review",
   "summary": "What is in and out of the Deepwell alpha, and the quality bar for each system.",
   "tags": [
    "alpha",
    "scope",
    "planning"
   ],
   "title": "Alpha Scope Brief",
   "updatedBy": null,
   "updatedDaysAgo": 3,
   "version": 2
  },
  {
   "id": "doc-016",
   "category": "Reference",
   "createdDaysAgo": 140,
   "createdBy": null,
   "department": "Engineering",
   "game": "Deepwell",
   "link": "",
   "ownerId": "eng-002",
   "pinned": false,
   "shortName": "Tech-Design-Overview",
   "status": "Approved",
   "summary": "Architecture notes for Deepwell: module boundaries, save data format and the build pipeline.",
   "tags": [
    "engineering",
    "architecture"
   ],
   "title": "Technical Design Overview",
   "updatedBy": null,
   "updatedDaysAgo": 28,
   "version": 2
  },
  {
   "id": "doc-017",
   "category": "Reference",
   "createdDaysAgo": 12,
   "createdBy": null,
   "department": "Production",
   "game": "Deepwell",
   "link": "",
   "ownerId": "des-005",
   "pinned": false,
   "shortName": "QA-Lead-Role",
   "status": "Draft",
   "summary": "Responsibilities and expectations for the open Deepwell QA lead role, for the hiring pipeline.",
   "tags": [
    "hiring",
    "qa",
    "role"
   ],
   "title": "QA Lead Role Description",
   "updatedBy": null,
   "updatedDaysAgo": 4,
   "version": 1
  },
  {
   "id": "doc-018",
   "category": "Brief",
   "createdDaysAgo": 28,
   "createdBy": null,
   "department": "Art",
   "game": "Closing Shift",
   "link": "",
   "ownerId": "art-011",
   "pinned": false,
   "shortName": "Trailer-Brief-v2",
   "status": "In review",
   "summary": "Beats, runtime and music direction for the second cut of the Closing Shift trailer.",
   "tags": [
    "trailer",
    "marketing",
    "video"
   ],
   "title": "Trailer Brief",
   "updatedBy": null,
   "updatedDaysAgo": 1,
   "version": 2
  },
  {
   "id": "doc-019",
   "category": "Process",
   "createdDaysAgo": 130,
   "createdBy": null,
   "department": "Engineering",
   "game": "Closing Shift",
   "link": "",
   "ownerId": "eng-003",
   "pinned": false,
   "shortName": "Unreal-Setup",
   "status": "Approved",
   "summary": "How to clone, configure and build the Unreal project on a fresh machine, including the common errors.",
   "tags": [
    "unreal",
    "setup",
    "onboarding"
   ],
   "title": "Unreal Project Setup Guide",
   "updatedBy": null,
   "updatedDaysAgo": 15,
   "version": 3
  },
  {
   "id": "doc-020",
   "category": "Reference",
   "createdDaysAgo": 260,
   "createdBy": null,
   "department": "Design",
   "game": "Closing Shift",
   "link": "",
   "ownerId": "des-008",
   "pinned": false,
   "shortName": "Prototype-Notes",
   "status": "Archived",
   "summary": "Early prototype findings, kept for history. Superseded by the current design document.",
   "tags": [
    "prototype",
    "archive"
   ],
   "title": "Prototype Notes (superseded)",
   "updatedBy": null,
   "updatedDaysAgo": 120,
   "version": 1
  }
 ]
}