# Earth Scene (4th Scene) - Project Archive Context

## Overview

The 4th scene displays a portfolio project showcase with a space/interstellar theme. It's called "Earth Orbit" where a warship approaches Earth, serving as the backdrop for displaying project archives.

## Scene Configuration

- **Scene Type**: `earth` (mapped from `earth-orbit` in Payload)
- **Scroll Range**: 65% → 87% (22% of total scroll)
- **Theme**: Mission Control / Holographic Archive aesthetic

## UI Structure (EarthUI.tsx)

### Phase 1: Mission Briefing (0-25% of scene scroll)

- **Duration**: Scene scroll 0% → 25%
- **Content**:
  - Heading (top-right): CMS-controlled "Project Archive"
  - Subheading: CMS-controlled "Deployment Record"
  - Description (bottom-left): CMS-controlled text
- **Styling**: Encrypted text reveal, corner borders, scanning line effects
- **Fade**: Starts fading out at 20%, fully gone by 25%

### Phase 2: Featured Projects Holographic Display (25-60% of scene scroll)

- **Duration**: Scene scroll 25% → 60%
- **Content**: Shows 2-3 featured projects sequentially as holographic cards
- **Features**:
  - Floating holographic cards (JARVIS-style wireframe)
  - Each card shows: thumbnail image, title, year, tech stack icons (first 5)
  - Sequential display at different positions:
    - Position 0: top-left (20%, 25%)
    - Position 1: center-right (70%, 40%)
    - Position 2: bottom-left (25%, 70%)
  - NOT clickable in this phase
  - Cards have: corner decorations, scanning lines, glow effects, "MISSION FILE #X" indicator

### Phase 3: Full Archive Grid (60-100% of scene scroll)

- **Duration**: Scene scroll 60% → 100%
- **Header**: Static "FULL MISSION LOG" heading with project count
- **Content**: Grid of ALL projects (featured + non-featured)
- **Layout**: Responsive grid (1 col mobile, 2 tablet, 3 desktop)
- **Features**:
  - Clickable cards navigate to `/projects/{slug}`
  - Hover effects: glow, border color change, scale on thumbnail, "ACCESS DETAILS" overlay
  - Each card shows: thumbnail, title, year, tech stack icons (first 4, +X if more)
  - Sequential fade-in animation (0.1s delay per card)

## Data Structure

### Payload Collections

#### Projects Collection (`projects`)

```typescript
{
  slug: "projects",
  fields: [
    { name: "title", type: "text", required: true },
    { name: "slug", type: "text", required: true, unique: true }, // auto-generated from title
    { name: "description", type: "richText", required: true },
    { name: "year", type: "number", required: true },
    { name: "mainImage", type: "upload", relationTo: "media", required: true },
    { name: "thumbnailImage", type: "upload", relationTo: "media", required: false },
    { name: "gallery", type: "array", fields: [
      { name: "image", type: "upload", relationTo: "media" },
      { name: "caption", type: "text" }
    ]},
    { name: "liveUrl", type: "text", required: false },
    { name: "githubUrl", type: "text", required: false },
    { name: "techStack", type: "relationship", relationTo: "tech-stack", hasMany: true, required: true },
    { name: "role", type: "text", required: true },
    { name: "client", type: "text", required: false },
    { name: "duration", type: "text", required: false },
    { name: "featured", type: "checkbox", defaultValue: false },
    { name: "order", type: "number", defaultValue: 0 }
  ]
}
```

#### Scenes Collection - Earth Orbit Entry

```typescript
{
  heading: "Project Archive",
  subheading: "Deployment Record",
  sceneType: "earth-orbit",
  description: "Rich text description",
  projects: [] // Relationship to featured projects (optional, not currently used)
}
```

### API Endpoints

#### `/api/projects-full/route.ts`

Custom endpoint that fetches projects with full relationship population:

```typescript
import { getPayload } from "payload";
import config from "@payload-config";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const payload = await getPayload({ config });

    const result = await payload.find({
      collection: "projects",
      depth: 3, // Populates mainImage.cloudinaryUrl and techStack[].icon.cloudinaryUrl
      limit: 100,
    });

    console.log(`✅ Fetched ${result.docs.length} projects with full depth`);

    return Response.json(result);
  } catch (error: any) {
    console.error("API Error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
```

#### `/api/scenes-full?sceneType=earth-orbit`

Fetches the Earth scene data with populated relationships.

### Data Fetching in MultiScenePortfolio.tsx

```typescript
// Fetch projects alongside scenes
const projectsResponse = await fetch('/api/projects-full');
const projectsData = await projectsResponse.json();
allContent.projects = projectsData.docs || [];

// Scene data mapping
const keyMapping = {
  "earth-orbit": "earth", // Maps Payload sceneType to scene config key
};

// Component rendering
{!isLoading &&
  currentScene === "earth" &&
  !transitionState.isTransitioning &&
  contentData?.earth && (
    <EarthUI
      initialData={contentData.earth}
      allProjects={contentData.projects || []}
      scrollProgress={getLocalProgress(scrollProgress, "earth") || 0}
    />
  )}
```

## TypeScript Interfaces

```typescript
interface Project {
  id: string;
  title: string;
  slug: string;
  year: number;
  mainImage: {
    url?: string;
    cloudinaryUrl?: string;
    alt?: string;
  };
  techStack: Array<{
    name: string;
    icon: {
      url?: string;
      cloudinaryUrl?: string;
    };
  }>;
  featured: boolean;
}

interface EarthUIProps {
  initialData: any; // Scene data from CMS
  allProjects: Project[];
  scrollProgress: number; // 0 to 1 for Earth scene
}
```

## Styling Theme

- **Primary color**: Uses Tailwind `primary` color for borders, accents, glows
- **Background**: Semi-transparent dark backgrounds with backdrop blur (`bg-background/40 backdrop-blur-md`)
- **Borders**: Corner decorations (top-left, top-right, bottom-left, bottom-right with 2px primary borders)
- **Effects**: Scanning lines, pulse animations, holographic glow
- **Typography**: Monospace for technical elements, uppercase for headers
- **Icons**: White circular backgrounds (`bg-white`) with tech stack logos for better contrast
- **Images**: `object-contain` to show full image without cropping, `bg-background/20` for empty space

## Key Components Used

- **EncryptedText**: Character-by-character reveal animation with random characters
- **framer-motion**: AnimatePresence for phase transitions, motion.div for animations
- **ScrollFlipWords**: Not used in this scene (used in Mars Surface)
- **Custom scanning line**: Animated gradient line that moves vertically

## Navigation

- Phase 3 grid cards are clickable
- Click navigates to: `window.open('/projects/${slug}', '_self')`
- Slug pages need to be created separately at `/projects/[slug]`

## Key Technical Notes

- Uses `<img>` with `eslint-disable-next-line @next/next/no-img-element` comments (not Next.js Image due to Cloudinary dynamic URLs)
- Encrypted text component for reveal animations (imported from BlackHoleUI pattern)
- Scroll progress phases calculated from local scene progress (0-1 within the earth scene)
- Featured projects filtered from `allProjects.filter(p => p.featured).slice(0, 3)`
- Tech stack icons limited to first 4-5 with "+X" indicator if more exist
- All images use `cloudinaryUrl` as primary source with `url` as fallback
- Grid cards have staggered fade-in with `delay: index * 0.1`

## Phase Opacity Calculations

```typescript
// Phase 1: Fade out from 20-25%
const phase1Opacity = isPhase1
  ? scrollProgress < 0.2
    ? 1
    : Math.max(0, 1 - (scrollProgress - 0.2) / 0.05)
  : 0;

// Phase 2: Fade in at 25-30%, fade out at 55-60%
const phase2Opacity = isPhase2
  ? scrollProgress < PHASE_2_START + 0.05
    ? (scrollProgress - PHASE_2_START) / 0.05
    : scrollProgress > PHASE_2_END - 0.05
      ? Math.max(0, 1 - (scrollProgress - (PHASE_2_END - 0.05)) / 0.05)
      : 1
  : 0;

// Phase 3: Fade in from 60-65%
const phase3Opacity = isPhase3
  ? Math.min(1, (scrollProgress - PHASE_3_START) / 0.05)
  : 0;
```

## Color Scheme Reference

- **Primary accent**: `border-primary`, `text-primary`, `bg-primary`
- **Foreground text**: `text-foreground`
- **Muted text**: `text-muted-foreground`
- **Background**: `bg-background`
- **Semi-transparent**: `/10`, `/20`, `/30`, `/40`, `/60` opacity modifiers

## File Structure

```
src/
├── app/
│   ├── (frontend)/
│   │   ├── components/
│   │   │   └── ui/
│   │   │       └── EarthUI.tsx
│   │   └── lib/
│   │       └── scene.configs.ts
│   └── api/
│       └── projects-full/
│           └── route.ts
└── payload.config.ts
```
