# Unisza Classroom Finder

A lightweight, mobile-first prototype for finding classrooms and buildings on campus, browsing room facilities, saving rooms, following step-by-step directions, and reserving classrooms through a fully local booking workflow. It is built with plain HTML, CSS and JavaScript — no build step or dependencies.

## Features

- Search rooms by name, room number, or building
- Filter by room type and sort by nearest / name
- Room details with facilities and a route preview on the FIK Building floor plan
- Step-by-step walking directions
- Save rooms for quick access
- Classroom booking with date, time slot, purpose, participant count and remarks
- Live booking status on cards, search results and room details: Available (green), Booked (red), Partially Occupied (orange)
- Per-room booking schedule/timeline with date selection, booking details and disabled occupied slots
- Validated bookings with conflict detection and cancellation, stored entirely in the browser
- Mock admin dashboard with classroom, booking and analytics management
- FIK Building floor plan with a tappable room list
- Optional larger-text mode and automatic dark theme support
- Responsive layout: bottom navigation on mobile, wider centred lists on tablet, and a persistent sidebar on desktop

## Project structure

```
.
├── index.html               # Home / entry point
├── 404.html                 # Custom GitHub Pages error page
├── README.md                # This file
├── .gitignore
├── .nojekyll
├── assets/
│   ├── css/styles.css       # Shared styles
│   ├── js/app.js            # Shared data, state, booking logic and page logic
│   ├── js/admin.js          # Mock admin dashboard logic
│   └── img/
│       ├── favicon.svg      # Site icon
│       ├── lecture.svg      # Lecture room placeholder
│       ├── lab.svg          # Laboratory placeholder
│       ├── office.svg       # Office placeholder
│       └── facility.svg     # Facility placeholder
├── pages/
│   ├── search.html
│   ├── results.html
│   ├── details.html
│   ├── booking.html         # Classroom booking form
│   ├── bookings.html        # Confirmed bookings list
│   ├── admin-login.html     # Mock administrator sign in
│   ├── admin.html           # Admin dashboard (all views)
│   ├── navigate.html
│   ├── map.html
│   ├── saved.html
│   └── profile.html
└── archive/                 # Original single-file prototype (reference only)
```

## Running locally

Because the app uses only relative paths, opening `index.html` directly in a browser works. To run it from a local server instead:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## State and navigation

Pages are plain HTML documents linked with relative URLs. Search state, saved rooms, the current route step and display preferences are stored in `sessionStorage` (with a `window.name` fallback for browsers that block storage on `file://` URLs). All links are relative, so the site works from a domain root or a GitHub Pages project subpath.

Classroom records use `uniszafind-rooms`, bookings use `uniszafind-bookings`, and the mock admin session uses `uniszafind-admin`, all in `localStorage` (with a `sessionStorage` fallback). Rooms reseed once when the bundled room set changes (tracked by `uniszafind-rooms-seed`), so existing browsers pick up the FIK Building rooms; bookings are seeded only when the key does not already exist. No account, server or network request is involved — everything exists only in the current browser. The dataset contains the FIK Building classrooms and laboratories with capacity, facilities, availability status and bookable time slots.

## Classroom booking

Open any bookable classroom from search, the map or a saved room, then tap **Book Classroom** on its details page. The form shows the room image, code, building, floor and capacity alongside the date, start/end time, purpose, participant count and optional remarks.

Validation runs entirely in the browser and covers:

- all required fields (date, times, purpose, participants)
- dates from today onwards
- an end time later than the start time
- times inside the room's published booking slots
- participant count between 1 and the room capacity
- no overlapping confirmed booking for the same room, date and time

Confirmed bookings appear on the **Bookings** page (also reachable from the main navigation and the Profile quick links), where they can be cancelled. Cancelling frees the slot immediately. Student bookings are approved automatically in this local demo; the admin dashboard uses seeded pending requests to demonstrate review.

Room status is calculated from approved bookings for the selected date: **Available** when no slot is reserved, **Partially Occupied** when some slots are reserved and others remain free, and **Booked** when every published slot is occupied. Rooms without bookable slots are shown as **Not bookable**. The details page includes a date picker, a slot-by-slot timeline and full booking information (room, date, times, purpose and booked by).

## Mock administrator dashboard

Open **Admin Login** from the home screen header or the Profile quick links. This is a local mock sign-in only — no real authentication or backend.

- Email: `admin@unifind.edu.my`
- Password: `admin123`

The dashboard has a sidebar with **Overview**, **Classroom Management**, **Booking Management**, **Analytics**, **Back to Student View** and **Logout**. Overview shows five dynamic summary cards. Classroom Management supports search, filters (building, capacity, status), add/edit/delete with confirmation, and manual availability changes. Booking Management supports search/filter by date, room and status, detail views, approve, reject and cancel actions, with overlap protection on approvals. Analytics uses CSS bars for bookings per day, most-booked rooms, utilization and status distribution — no chart dependency is added.

All student and admin screens read the same localStorage records, so changes are reflected on both sides after navigation or refresh.

## Publishing with GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source: Deploy from a branch**.
4. Choose your default branch (for example `main`) and the `/ (root)` folder, then save.
5. Your site will be available at `https://<username>.github.io/<repository>/`.

The `.nojekyll` file is included so GitHub Pages serves the static files as-is.

## 🎨 HMI & Interaction Design Principles

Unisza Classroom Finder is designed as a low-friction wayfinding tool for students who are often moving between classes. The interface reduces cognitive load by keeping the next action obvious, prevents navigation errors through constrained choices and clear feedback, and supports intuitive campus wayfinding with familiar search, map and turn-by-turn patterns.

### 1. The 5 Core Principles of Interaction Design

**Visibility**
- A high-contrast search field is placed at the top of the home and search screens, with the magnifying-glass icon and placeholder text making its purpose immediately clear.
- Filter chips stay visible above the results: **All, Classrooms & Lecture Spaces, Laboratories**. Room blocks are also visible and labelled on the FIK Building floor plan.
- The map always shows a “You are here” marker below the labelled rooms, so users never lose their spatial context.

**Feedback**
- Selecting a room opens its details immediately and its room is highlighted on the route preview, with a dashed path showing the way.
- Saving a room produces an instant toast confirmation and changes the button label to “Saved – tap to remove”.
- Navigation marks completed steps with a ✓ and ends with an explicit arrival message (“You’ve arrived at …”).
- Confirming a booking shows a “Booking confirmed” banner on the Bookings page, and cancelling shows a toast while the list updates immediately.
- Inline form errors explain exactly why a booking was rejected (for example, a past date, an end time before the start, or a conflicting reservation).
- *Planned for a future version:* a dedicated “Route Calculated” status and loading indicators for live routing.

**Constraints**
- Users can only choose from the defined room categories and existing buildings, so invalid filters cannot be selected.
- The booking form prevents invalid reservations: the date cannot be in the past, the end time must follow the start, times must fall inside the room's published slots, participants cannot exceed capacity, and overlapping bookings are rejected. Rooms without booking availability show a disabled button.
- Search is matched case-insensitively against room names, room codes and building names, so partial inputs such as `D5-0-10` work without strict formatting rules.
- *Planned for a future version:* disabling floor-level options that do not exist for the selected building and auto-formatting room codes.

**Consistency**
- The same icon set (magnifying glass, location pin, back arrow, bookmark, profile) and the same typography, chips, buttons and card styling are used across every screen.
- Back navigation behaves identically from search, results, room details, the campus map and directions, always returning to the previous screen.
- The main navigation contains the same five destinations (Home, Explore, Bookings, Saved, Profile) everywhere; it only changes presentation from a bottom bar on mobile to a sidebar on desktop.

**Affordance**
- The search box has a visible border, placeholder text and an icon, clearly communicating that it is editable.
- Result cards have elevation, a drop shadow and a chevron, signalling that they can be opened.
- The “Book Classroom” button is primary-coloured on bookable room details, with room image, building and room code shown above the form so users know exactly what they are reserving.
- Tappable rooms on the map use a pointer cursor and labels, and all interactive controls have at least 48px touch targets.

### 2. Cognitive & Mobile Ergonomics Principles

- **Recognition over Recall:** live suggestions, recent searches and category shortcuts (*Classrooms & Lecture Spaces, Laboratories*) mean students do not need to memorise exact room numbering formats.
- **Mental Model Alignment:** the FIK Building floor plan reflects the physical layout with a central corridor, named rooms, a “You are here” marker and a route path, while the step list follows familiar turn-by-turn map conventions. *Pinch-to-zoom and pan on floor plans are planned rather than implemented in this prototype.*
- **Glanceable & Mobile Ergonomics:** thumb-friendly bottom navigation on mobile, large touch targets and concise turn-by-turn instructions support use while walking outdoors.
- **Designing for Scanning Behaviour:** strong typographic hierarchy, high-contrast colours, clear category pills and automatic dark-theme support let students scan for the relevant room in seconds.

> Items marked *planned* are design intentions for future iterations, not features of the current prototype.

### 3. Summary Matrix

| HMI Principle | UI Implementation | User Benefit |
| --- | --- | --- |
| Visibility | Prominent search field, persistent category chips, labelled rooms and “You are here” marker | The next action and current location are always obvious |
| Feedback | Room highlight, dashed route, save toast, ✓ on completed steps, arrival message, booking confirmation banner, cancel toast, inline form errors | Users know immediately whether an action succeeded and where they are |
| Constraints | Predefined categories/buildings, forgiving room-code matching, and validated booking dates/times/capacity/conflicts; planned floor-level constraints | Fewer invalid inputs and less trial and error |
| Consistency | Shared icon set, typography, components and back behaviour across all pages | Less relearning when moving between screens |
| Affordance | Bordered inputs, elevated cards with chevrons, prominent Book Classroom button, pointer-cursor map rooms, 48px targets | Interactive elements are easy to spot and tap |
| Recognition over Recall | Suggestions, recent searches and category shortcuts | No need to memorise room codes or building names |
| Mental Model Alignment | Floor plan with corridor, route path and turn-by-turn steps | The interface matches how students think about the physical campus |
| Glanceable & Mobile Ergonomics | Bottom nav on mobile, large targets, short step text | Safe, quick use while walking between classes |
| Designing for Scanning | High contrast, clear hierarchy, colour-coded pills, dark theme | Fast decision-making when running late |
