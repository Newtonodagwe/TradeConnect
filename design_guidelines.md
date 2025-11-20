# Free Trade Portal Design Guidelines

## Design Approach

**Selected Framework: Material Design System**
This enterprise government portal requires clarity, trust, and efficiency. Material Design provides robust patterns for data-heavy applications, form workflows, and multi-role dashboards while maintaining professional credibility essential for cross-border regulatory platforms.

**Key Principles:**
- Information hierarchy over decoration
- Clear workflow progression
- Trust through transparency and status visibility
- Responsive across devices (officials in offices, traders on mobile)

---

## Typography

**Font Family:** Roboto (via Google Fonts CDN)
- Headings: Roboto Medium (500) and Bold (700)
- Body: Roboto Regular (400)
- Data/Numbers: Roboto Mono for reference numbers, application IDs

**Hierarchy:**
- Page Titles: text-3xl md:text-4xl font-bold
- Section Headers: text-xl md:text-2xl font-medium
- Card Titles: text-lg font-medium
- Body Text: text-base leading-relaxed
- Metadata/Labels: text-sm font-medium uppercase tracking-wide
- Application IDs/Numbers: font-mono text-sm

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Micro-spacing (within components): p-2, gap-2, space-x-2
- Standard component padding: p-4, p-6
- Section spacing: py-8, py-12, py-16
- Page margins: px-4 md:px-6 lg:px-8

**Grid System:**
- Dashboard cards: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Two-column layouts: grid md:grid-cols-2 gap-8
- Application lists: Single column stack with full details
- Max content width: max-w-7xl for full dashboards, max-w-3xl for forms

---

## Component Library

### Navigation Structure
**Top Navigation Bar:**
- Full-width header with logo (Sierra Leone & Nigeria flags/emblems)
- Horizontal menu: Dashboard | Applications | Documents | Market Intelligence | Messages
- Right-aligned: Notifications bell, user profile dropdown
- Sticky positioning with elevation shadow

**Mobile:** Hamburger menu with slide-out drawer

### Dashboard Layout (Home)
**Quick Stats Cards (Hero Replacement):**
- 4-column grid on desktop showing: Active Applications, Pending Reviews, Approved Permits, Documents Uploaded
- Each card: large number display, icon, trend indicator, subtle elevation
- No traditional hero image - immediate data access

**Recent Activity Feed:**
- Two-column layout: Left (Recent Applications list), Right (Market Updates sidebar)
- Each application item: status badge, title, date, view details link
- Clear visual status indicators (pending/approved/rejected with appropriate icons)

### Application Forms
**Multi-Step Form Pattern:**
- Progress indicator at top: stepped navigation showing 4 stages (Business Info → Documents → Review → Submit)
- Single-column form layout (max-w-2xl)
- Grouped field sections with clear labels
- Document upload zones: dashed border, drag-and-drop areas with file type indicators
- Actions: Secondary "Save Draft" + Primary "Continue" buttons
- Validation messages inline with fields

### Application Review Portal (Officials)
**Split-Screen Layout:**
- Left panel (40%): Application details with all submitted information
- Right panel (60%): Document preview with zoom controls
- Bottom action bar: Approve/Reject/Request More Info buttons with comment field
- Timeline view showing all interactions and status changes

### Document Management
**File Grid View:**
- 3-column card grid for uploaded documents
- Each card: document thumbnail/icon, filename, upload date, category tag, download/delete actions
- Filter tabs above grid: All Documents, Permits, Certificates, Customs, Compliance
- Search bar with category filtering

### Market Intelligence Center
**Data-Rich Dashboard:**
- Top banner: Key trade statistics between Sierra Leone ↔ Nigeria (3-4 stat blocks)
- Tab navigation: Trade Statistics | Regulations | Tariffs | Sector Opportunities
- Mixed content: data tables, chart placeholders, regulatory text with expandable sections
- Download reports button for each section

### Messaging System
**Inbox Interface:**
- Three-panel layout: Conversations list (left), message thread (center), application context panel (right)
- Each message: sender avatar, timestamp, read/unread indicator
- Compose: Rich text area with file attachment option
- Thread connected to specific permit application with reference link

### Status Indicators & Badges
**Application Status:**
- Pending: Outlined badge with clock icon
- Under Review: Outlined badge with eye icon
- Approved: Solid badge with checkmark icon
- Rejected: Outlined badge with X icon
- More Info Needed: Warning-style outlined badge

### Cards & Elevation
**Standard Card Pattern:**
- Background surface with subtle shadow
- Padding: p-6
- Rounded corners: rounded-lg
- Header with icon + title
- Divider between sections when needed
- Hover state: increased shadow

### Buttons
**Primary Actions:** Solid fill, medium weight text
**Secondary Actions:** Outlined style
**Tertiary:** Text-only with underline on hover
**Icon Buttons:** Square with icon, used for actions (download, delete, edit)

All buttons: px-6 py-3, rounded-md, smooth transitions

### Tables
**Data Tables (for permit lists, trade data):**
- Full-width with horizontal scroll on mobile
- Alternating row treatment for readability
- Sortable column headers with arrow indicators
- Row actions: icon buttons (view, edit, download)
- Pagination controls at bottom

---

## Images

**National Identity Elements:**
- Place Sierra Leone and Nigeria flag icons in header logo area (small, 24x24px)
- AfCFTA logo in footer
- NO large hero images - this is a data/utility-first portal

**Document Thumbnails:**
- Use document type icons (PDF, JPG, PNG) in file management grids
- User profile avatars in messaging and application review sections
- Chart/graph placeholders in Market Intelligence dashboards

**Trust Indicators:**
- Small verification badges next to approved business profiles
- Government seal watermarks on official permit documents (subtle, 10% opacity)

---

## Animations

**Minimal, Purposeful Only:**
- Smooth page transitions (fade in content)
- Loading spinners for async operations (document uploads, application submission)
- Toast notifications slide in from top-right for success/error messages
- NO decorative animations - focus on workflow efficiency