# CampusConnect · PEC Chandigarh — UI/UX Design Guide

## Color System
| Role | Light Mode | Dark Mode | Notes |
| --- | --- | --- | --- |
| Primary Background | `#FFFFFF` (Pure White) | `#0A1C4E` (Royal Blue) | User-specified theme base |
| Elevated Card Surface | `#FFFFFF` / `#F8FAFF` | `#112A6E` / `#163587` | High contrast separation |
| Borders | `#D8E2F3` | `rgba(147,178,255,0.22)` | Subtle geometric depth |
| Primary Text | `#0B1D51` (Deep Royal) | `#F8FAFF` (Crisp White) | WCAG AAA legible |
| Secondary Text | `#3B4F7D` | `#CBDAFC` | Comfortable hierarchy |
| **Primary Accent (Replaces Green)** | `#EA580C` (Vibrant Orange) | `#FB923C` (Warm Orange) | Verified badges, live dots, CTAs, active tabs, success toasts |
| Danger / Cancelled | `#E11D48` (Crimson) | `#FB7185` | Lecture cancellations & urgent deadlines |
| Warning / Room Change | `#D97706` (Amber) | `#FBBF24` | Room shifts & rescheduling |
| Academic / Info | `#2563EB` (Royal Sky) | `#60A5FA` | Extra classes & substitutions |

> **Zero-Green Policy**: No green, emerald, teal, or lime is used anywhere in the interface. Orange carries all verified, active, live, and success meanings.

## Typography
- **Display Font**: `Outfit` (bold headings, hero slide titles, stats)
- **Body / UI Font**: `Plus Jakarta Sans` (clean readability for timetables, notices, forms)

## Animated Campus Landmark Carousel
Smooth 6-second crossfade + subtle Ken Burns zoom transition across 6 iconic PEC Chandigarh spots:
1. Centenary Hall
2. Centenary Gate
3. PEC Auditorium
4. PEC Central Library
5. PEC DSA Office
6. PEC Market

Includes progress indicators, manual dot/arrow navigation, pause-on-hover, and quick location badges.

## Key UX Flows
- **Integrated Dual Login**: PEC Logo + distinct **Student Login** and **Teacher / Faculty & Admin Login** tabs with branch-aware email validation.
- **Persistent Light/Dark Switch**: One-click toggle in Navbar & Login page.
- **Smart Notification Drawer**: Unread badge count in orange, filtered by student branch/semester/section.
- **Role-Based Admin Console**: Uncluttered tabbed workspace for Announcements, Schedules, and CR/Admin Access Control.
