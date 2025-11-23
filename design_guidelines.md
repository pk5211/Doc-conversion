# Document Conversion App - Design Guidelines

## Design Approach
**Selected Framework**: Material Design + Modern SaaS File Handling Patterns
- Drawing inspiration from Dropbox, WeTransfer, and Smallpdf for file upload/conversion flows
- Material Design principles for clear visual feedback during processing states
- Focus on clarity, efficiency, and trust-building through professional presentation

## Typography System
**Font Family**: Inter (Google Fonts)
- Headings: 600 weight
- Body: 400 weight
- Buttons/Labels: 500 weight

**Type Scale**:
- Hero Headline: text-5xl md:text-6xl
- Section Headers: text-3xl md:text-4xl
- Feature Titles: text-xl
- Body Text: text-base
- Helper Text: text-sm
- Micro Copy: text-xs

## Layout & Spacing System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Component padding: p-6 or p-8
- Section spacing: py-16 md:py-24
- Element gaps: gap-4 or gap-6
- Card padding: p-6 md:p-8

**Container Strategy**:
- Max-width: max-w-6xl for content sections
- Upload zone: max-w-3xl centered
- Results preview: max-w-5xl

## Core Page Structure

### Landing Page (5 sections)

**1. Hero Section** (60vh on desktop)
- Centered layout with headline + subheadline + CTA
- Include hero image: Abstract illustration showing documents transforming/flowing between different file type icons (PDF→Word→Excel flow visualization)
- Headline emphasizes speed and simplicity
- Primary CTA button with blurred background overlay on image
- Trust indicator below CTA: "Trusted by 50,000+ users • Secure & Private"

**2. File Upload Interface** 
- Large drag-and-drop zone (min-h-96) with dashed border
- Icon: Large document/upload icon centered
- Supporting text: "Drag & drop your file here or click to browse"
- Supported formats list below: PDF, DOCX, XLSX, PPTX, JPG, PNG
- File size limit indicator: "Maximum 50MB"

**3. Features Grid** (3 columns desktop, 1 column mobile)
Each feature card includes:
- Icon at top
- Feature title (text-xl)
- 2-3 line description
- Features: "Fast Conversion", "Multiple Formats", "Secure Processing", "Batch Convert", "Preserve Formatting", "Download Instantly"

**4. How It Works** (3-step process)
- Horizontal timeline layout on desktop
- Step cards with number badges (1, 2, 3)
- Step 1: Upload Document
- Step 2: Select Format
- Step 3: Download Result
- Each step has icon + title + brief description

**5. Footer**
- Two-column layout: Left (logo + tagline), Right (Quick links + Privacy/Terms)
- Newsletter signup: "Get conversion tips" with email input + button
- Social proof: "Converted 1M+ documents this month"

### Conversion Flow Pages

**Upload State**:
- Compact header with logo + "New Conversion" link
- Centered upload zone (as described above)
- Recently converted files list below (if applicable)

**Processing State**:
- Progress indicator: Circular spinner with percentage
- Status text: "Converting your document..."
- File info card: filename, size, format shown
- Estimated time remaining
- Cancel button

**Success/Preview State**:
- Success message with checkmark icon
- File preview card showing:
  - Original filename → New filename
  - File size comparison
  - Format badges (PDF → DOCX)
  - Content preview pane: First 500 characters of extracted text with "..." truncation
- Primary "Download" button (large, prominent)
- Secondary "Convert Another" button
- Share options: "Copy Link" button

**Error State**:
- Error icon + clear error message
- Helpful suggestions for resolution
- "Try Again" button
- Link to supported formats documentation

## Component Library

**Buttons**:
- Primary: Rounded (rounded-lg), bold text, px-8 py-3
- Secondary: Outlined variant, same sizing
- Icon buttons: Circular for actions

**Cards**:
- Rounded corners: rounded-xl
- Subtle shadow: shadow-md
- Padding: p-6 md:p-8
- Hover state: subtle lift (shadow-lg transition)

**File Upload Zone**:
- Dashed border (border-dashed border-2)
- Large padding: p-12 md:p-16
- Rounded: rounded-2xl
- Active drag state: solid border, slightly scaled

**Progress Indicators**:
- Circular spinner for indeterminate
- Linear progress bar with percentage for determinate
- Width: w-full, height: h-2

**Input Fields**:
- Rounded: rounded-lg
- Padding: px-4 py-3
- Border width: border-2
- Focus ring: ring-2 ring-offset-2

**Badges**:
- File format badges: Uppercase text, rounded-md, px-3 py-1, text-xs font-semibold
- Status badges: Dot indicator + text

## Interaction Patterns

**File Upload**:
- Drag-over state changes border style and shows acceptance
- File selection shows immediate feedback with filename
- Multiple file support shows queue with individual progress

**Conversion Process**:
- Automatic transition from upload → processing → success
- No page refreshes, smooth state transitions
- Success state auto-shows after 0.5s delay post-conversion

**Downloads**:
- Single click initiates download
- Show brief toast notification: "Download started"
- Keep user on success page for potential additional conversions

## Responsive Behavior
- Mobile: Single column, full-width upload zones, stacked feature cards
- Tablet: 2-column grids where applicable
- Desktop: Full multi-column layouts with generous spacing

## Images Specification

**Hero Image**:
- Placement: Background of hero section with overlay
- Description: Modern, abstract illustration showing documents in motion - flowing lines connecting different file type icons (PDF, Word, Excel, PowerPoint). Gradient-style with depth, conveying transformation and speed
- Treatment: Slight blur or overlay to ensure text readability

**Feature Section Icons**:
- Use Heroicons library via CDN
- Icons: DocumentIcon, BoltIcon, ShieldCheckIcon, RectangleStackIcon, DocumentCheckIcon, ArrowDownTrayIcon

This design prioritizes clarity, trust, and efficiency - essential for a utility application where users need confidence their documents are being handled properly.