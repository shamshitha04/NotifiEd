# Smart Academic Information System - Design Guidelines

## Design Approach: Material Design System
**Justification:** Information-dense educational management platform requiring clear hierarchy, robust data displays, and proven interaction patterns. Material Design provides excellent components for dashboards, tables, and notification systems essential for this utility-focused application.

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Primary: 210 100% 45% (Professional Blue - trust and education)
- Primary Hover: 210 100% 38%
- Secondary: 280 60% 50% (Deep Purple - academic sophistication)
- Success: 142 71% 45% (Green - positive actions)
- Warning: 38 92% 50% (Amber - alerts)
- Error: 0 84% 60% (Red - critical actions)
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Text Primary: 220 13% 18%
- Text Secondary: 220 9% 46%

**Dark Mode:**
- Primary: 210 100% 60%
- Primary Hover: 210 100% 65%
- Secondary: 280 60% 65%
- Success: 142 71% 55%
- Warning: 38 92% 60%
- Error: 0 84% 65%
- Background: 220 13% 10%
- Surface: 220 13% 14%
- Text Primary: 0 0% 95%
- Text Secondary: 220 9% 70%

### B. Typography
- **Font Family:** 'Inter' for UI, 'Poppins' for headings (Google Fonts CDN)
- **Headings:** Poppins - Bold (600-700), sizes: text-3xl (dashboards), text-2xl (sections), text-xl (cards)
- **Body:** Inter - Regular (400), Medium (500), text-base (primary), text-sm (secondary)
- **Labels:** Inter - Medium (500), text-sm, uppercase tracking-wide for form labels
- **Data/Tables:** Inter - Regular (400), text-sm, tabular-nums for consistent alignment

### C. Layout System
**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4, p-6 (cards, sections)
- Section margins: mb-6, mb-8
- Element spacing: gap-4, gap-6 (grids, flex containers)
- Page containers: max-w-7xl with px-4 md:px-6 lg:px-8

**Grid Systems:**
- Dashboard cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Data tables: Full-width responsive with horizontal scroll on mobile
- Forms: Single column with max-w-2xl for optimal readability

### D. Component Library

**Navigation:**
- Top navbar: Fixed header with role-specific navigation, notification bell with badge counter, user avatar dropdown
- Sidebar (Admin/Faculty): Collapsible on mobile, icon + label navigation items with active state indicators
- Breadcrumbs: For nested pages (Syllabus > Subject > Details)

**Dashboard Cards:**
- Elevated cards with subtle shadow (shadow-md), rounded-lg borders
- Card headers with icon, title, and action button
- Stat cards: Large numbers (text-3xl), label below, trend indicator (up/down arrows)
- Quick action cards: Icon left, title, description, arrow right

**Data Displays:**
- Tables: Striped rows, hover states, sortable column headers, action dropdowns per row
- Syllabus cards: Grid layout with subject name, faculty, date updated, download/view buttons
- Holiday cards: Date badge (left), title, description, state tag (right)

**Forms:**
- Input fields: Outlined style with floating labels, helper text below, error states with red border and message
- File upload: Drag-and-drop zone with browse button, file preview with remove option
- Dropdowns: Native select styled consistently or custom dropdown with search for long lists
- Date pickers: Calendar popup with Indian timezone (IST) display

**Notifications:**
- Bell icon with unread count badge (red circle with white number)
- Dropdown panel: List of notifications with icon, message, timestamp, mark-as-read option
- Notification types: Color-coded left border (blue: syllabus, purple: holiday, green: success)
- Toast notifications: Bottom-right corner, auto-dismiss after 5s, with close button

**Buttons:**
- Primary: bg-primary text-white, rounded-lg px-4 py-2, hover state with brightness increase
- Secondary: border-primary text-primary bg-transparent, same padding/radius
- Icon buttons: Square or circular, p-2, hover bg-gray-100 dark:bg-gray-800
- Floating Action Button (FAB): Fixed bottom-right for primary actions (Admin: Add Holiday)

**Overlays:**
- Modals: Centered, max-w-2xl, backdrop blur with dark overlay, slide-in animation
- Confirmation dialogs: Compact modal with title, message, cancel/confirm buttons
- Search overlay: Full-width dropdown from navbar with recent searches and suggestions

### E. Role-Specific Dashboard Layouts

**Student Dashboard:**
- Top stats row: Upcoming holidays count, New syllabi count, Unread notifications
- Main grid: Recently updated syllabus (left), Upcoming holidays (right), Notifications feed (bottom)
- Search bar: Prominent placement for syllabus search with department/subject filters

**Faculty Dashboard:**
- Upload syllabus section: Featured card at top with drag-drop upload area
- My Syllabi: Grid of uploaded syllabi with edit/delete actions
- Holidays calendar: Month view with marked dates
- Student notification insights: How many students notified for recent updates

**Admin Dashboard:**
- Management cards: Users, Holidays, System stats in 3-column grid
- Quick actions: Add Holiday (FAB), Manage Users, Send Announcement
- Recent activity feed: Latest uploads, holiday additions, user registrations
- Analytics: Charts showing engagement (syllabus downloads, notification reads)

### F. Responsive Behavior
- Desktop (lg): Multi-column dashboards, sidebar navigation visible
- Tablet (md): 2-column grids, hamburger menu for sidebar
- Mobile: Single column stacking, bottom navigation for primary actions, collapsible search

### G. Animations (Minimal)
- Page transitions: Simple fade (200ms)
- Notification bell: Gentle shake animation on new notification
- Card hover: Subtle lift with shadow increase (transform translateY(-2px))
- Modal/dropdown: Slide and fade entrance (300ms ease-out)
- Loading states: Skeleton screens with shimmer effect

### H. Cultural Considerations
- Date format: DD/MM/YYYY (Indian standard)
- Timezone: IST displayed explicitly on timestamps
- Holiday tags: State-specific badges with distinct colors
- Language support: English primary, with provision for Hindi labels
- Academic year cycle: April to March consideration in date pickers