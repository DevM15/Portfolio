# Graph Report - portfolio  (2026-12-19)

## Corpus Check
- 81 files · ~89,520 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 29 file(s) not represented in the graph (top: .url 14, .cur 11, .ani 3)

## Summary
- 465 nodes · 912 edges · 36 communities (24 shown, 12 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 76 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `391d27a9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- p5.min.js
- App.jsx
- vanta.topology.min.js
- framer-motion
- TextLoop.jsx
- CircularGallery.jsx
- Projects.jsx
- dependencies
- ParticleText.jsx
- ProjectsSection.jsx
- package.json
- Learn More
- FlexCarousel.jsx
- react
- SkillsSection.jsx
- manifest.json
- TechText.jsx
- scripts
- AgentLab.jsx
- extends
- HorizontalProjects.jsx
- SkillsAnimation.jsx
- Cloud.jsx
- Experience.jsx
- Terminal.jsx
- WhatIBuild.jsx
- @testing-library/jest-dom
- SystemNodes.jsx
- WorkExperience.jsx
- react-scripts@5.0.1
- web-vitals

## God Nodes (most connected - your core abstractions)
1. `react` - 46 edges
2. `framer-motion` - 37 edges
3. `l()` - 22 edges
4. `a()` - 22 edges
5. `d()` - 22 edges
6. `g()` - 21 edges
7. `b()` - 20 edges
8. `i()` - 17 edges
9. `s()` - 17 edges
10. `p()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `TextLoop()`  [EXTRACTED]
  src/App.jsx → src/components/TextLoop/TextLoop.jsx
- `App()` --calls--> `ProjectsSection()`  [EXTRACTED]
  src/App.jsx → src/sections/ProjectsSection.jsx
- `DMIdentityCard()` --calls--> `DecayCard()`  [EXTRACTED]
  src/components/entrance/DMIdentityCard.jsx → src/components/DecayCard/DecayCard.jsx
- `SkillsSection()` --calls--> `InfiniteSpiral()`  [EXTRACTED]
  src/sections/SkillsSection.jsx → src/components/InfiniteSpiral/InfiniteSpiral.jsx
- `HomeSection()` --calls--> `TechText()`  [EXTRACTED]
  src/sections/HomeSection.jsx → src/components/TechText/TechText.jsx

## Import Cycles
- None detected.

## Communities (36 total, 12 thin omitted)

### Community 0 - "p5.min.js"
Cohesion: 0.05
Nodes (69): a(), ae(), b(), br(), c(), ce(), cr(), Ct() (+61 more)

### Community 1 - "App.jsx"
Cohesion: 0.07
Nodes (37): ALL_VIEWS, App(), FILTERS, NAV_SECTIONS, WORK_PROJECTS, ClickRippleItem(), CustomCursor(), clamp() (+29 more)

### Community 2 - "vanta.topology.min.js"
Cohesion: 0.11
Nodes (23): animationLoop(), applyCanvasStyles(), constructor(), d, p(), destroy(), getCanvasElement(), getCanvasRect() (+15 more)

### Community 3 - "framer-motion"
Cohesion: 0.12
Nodes (4): framer-motion, CARD_ITERATIONS, DMIdentityCard(), PortfolioEntrance()

### Community 4 - "TextLoop.jsx"
Cohesion: 0.18
Nodes (15): gsap@^3.15.1, gsap, getDashPattern(), getWipeFrames(), StrokeText(), buildFade(), buildPath(), circleRadius() (+7 more)

### Community 5 - "CircularGallery.jsx"
Cohesion: 0.18
Nodes (15): CircularGallery(), clamp(), CLASSES, compile(), DEFAULT_ITEMS, deriveFontFamilyFromUrl(), ease(), fontScale() (+7 more)

### Community 6 - "Projects.jsx"
Cohesion: 0.17
Nodes (9): @fortawesome/free-brands-svg-icons@^6.7.2, @fortawesome/free-solid-svg-icons@^6.7.2, @fortawesome/react-fontawesome@^0.2.2, @fortawesome/free-brands-svg-icons, @fortawesome/free-solid-svg-icons, @fortawesome/react-fontawesome, ProjectCard(), Projects() (+1 more)

### Community 7 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @fortawesome/fontawesome-svg-core@^6.7.2, framer-motion@^14.9.0, gh-pages@^6.3.0, ogl@^1.0.11, react@^19.1.0, @testing-library/dom@^10.4.0, @testing-library/react@^16.3.0 (+7 more)

### Community 8 - "ParticleText.jsx"
Cohesion: 0.21
Nodes (11): clamp(), easeInFall(), easeInOutCubic(), easeOutCubic(), FADE_FLOOR, fadeAlpha(), ParticleText(), resolveFontSize() (+3 more)

### Community 9 - "ProjectsSection.jsx"
Cohesion: 0.26
Nodes (10): DigitalCD(), DigitalCDPlayer(), LargeProjectBrowser(), DiscTile(), mergeGitHubProjects(), ProjectsSection(), syncPublicRepositories(), repoNameFromUrl() (+2 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (13): browserslist, development, production, @fortawesome/free-regular-svg-icons@^6.7.2, react-dom@^19.1.0, devDependencies, tailwindcss@^3.4.17, name (+5 more)

### Community 11 - "Learn More"
Cohesion: 0.14
Nodes (13): Advanced Configuration, Analyzing the Bundle Size, Available Scripts, Code Splitting, Deployment, Getting Started with Create React App, Learn More, Making a Progressive Web App (+5 more)

### Community 12 - "FlexCarousel.jsx"
Cohesion: 0.24
Nodes (11): BEND_PRESETS, clamp01(), DEFAULT_ITEMS, Digits(), easeInOut(), easeOut(), easeOutQuint(), FIT_ASPECT (+3 more)

### Community 13 - "react"
Cohesion: 0.21
Nodes (5): react, SonyCDPPlayer(), PLAYER_STYLES, TurntablePlayer(), VinylRecord()

### Community 14 - "SkillsSection.jsx"
Cohesion: 0.33
Nodes (6): clamp(), InfiniteSpiral(), modulo(), smoothstep(), PROGRAMMING_LANGUAGES, STACK_MAP

### Community 15 - "manifest.json"
Cohesion: 0.25
Nodes (7): background_color, display, icons, name, short_name, start_url, theme_color

### Community 16 - "TechText.jsx"
Cohesion: 0.46
Nodes (6): approach(), clamp01(), noise(), signed(), smoothstep(), TechText()

### Community 17 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, eject, start, test

### Community 19 - "AgentLab.jsx"
Cohesion: 0.60
Nodes (4): AgentLab(), AgentNode(), agents, DataPackets()

### Community 20 - "extends"
Cohesion: 0.50
Nodes (4): eslintConfig, extends, react-app, react-app/jest

### Community 23 - "Cloud.jsx"
Cohesion: 0.67
Nodes (3): Cloud(), ServiceNode(), services

### Community 24 - "Experience.jsx"
Cohesion: 0.67
Nodes (3): Experience(), StageItem(), timelineStages

### Community 25 - "Terminal.jsx"
Cohesion: 0.67
Nodes (3): commands, Terminal(), TerminalLine()

### Community 26 - "WhatIBuild.jsx"
Cohesion: 0.67
Nodes (3): PillarCard(), pillars, WhatIBuild()

## Knowledge Gaps
- **2 isolated node(s):** `react-app`, `react-app/jest`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 154 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `App.jsx`, `framer-motion`, `TextLoop.jsx`, `CircularGallery.jsx`, `Projects.jsx`, `dependencies`, `ParticleText.jsx`, `ProjectsSection.jsx`, `package.json`, `FlexCarousel.jsx`, `SkillsSection.jsx`, `TechText.jsx`, `AgentLab.jsx`, `HorizontalProjects.jsx`, `SkillsAnimation.jsx`, `Cloud.jsx`, `Experience.jsx`, `Terminal.jsx`, `WhatIBuild.jsx`, `WorkExperience.jsx`?**
  _High betweenness centrality (0.246) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `l()` (e.g. with `j()` and `S()`) actually correct?**
  _`l()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **What connects `react-app`, `react-app/jest` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `p5.min.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0512287988923503 - nodes in this community are weakly interconnected._
- **Why does `framer-motion` connect `framer-motion` to `App.jsx`, `dependencies`, `ProjectsSection.jsx`, `package.json`, `react`, `SkillsSection.jsx`, `SectionWrapper.jsx`, `AgentLab.jsx`, `HorizontalProjects.jsx`, `SkillsAnimation.jsx`, `Cloud.jsx`, `Experience.jsx`, `Terminal.jsx`, `WhatIBuild.jsx`, `SystemNodes.jsx`, `WorkExperience.jsx`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `a()` (e.g. with `d()` and `j()`) actually correct?**
  _`a()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06954887218045112 - nodes in this community are weakly interconnected._