# Mohammed Nabil: Engineering Portfolio

Portfolio of a BS Mechatronics Engineering student at UET Peshawar: robotics, control, embedded systems and computer vision.

## Projects

| Project | Tools | Material |
| --- | --- | --- |
| Markerless intelligent stroboscope (final year project, in progress) | ESP32-S3, Edge AI | Concept |
| [Robotic arm workcell, ten self-checking tasks](https://github.com/mohammednabil-mech/cs113-workcell) | ROS 2, Gazebo, Python | [Report](public/media/reports/ros2-workcell-report.pdf), video |
| [Robot futsal, five motion controllers compared](https://github.com/mohammednabil-mech/robot-futsal-control) (with Abdul Haleem) | MATLAB, Simulink, fuzzy control, PID | [Report](public/media/reports/robot-futsal-report.pdf), [code](code/robot_futsal) |
| [6-DOF robotic arm simulator](https://github.com/mohammednabil-mech/6DOF-Robotic-Arm) | TypeScript, Three.js | [Report](public/media/reports/arm-simulator-report.pdf), video, screenshots |

The site also covers a line-following delivery robot, waste sorting, smart home, solar tracking, cup stabilisation, colour sorting, smart bin and automatic door projects.

## How the site is built

A static site written in HTML, CSS and TypeScript, bundled with Vite. It has no runtime dependencies.

```bash
npm install
npm run dev       # local server with live reload
npm run build     # type-check and build into dist/
npm run preview   # serve the built site
```

Requires Node.js 18 or newer.

## Repository layout

```
index.html                     page content
src/                           TypeScript and styles
src/data/profile.ts            name, email and profile links
public/cv/                     CV (PDF)
public/media/covers/           project card pictures
public/media/photos/           project galleries
public/media/videos/           demonstration videos
public/media/reports/          technical reports (PDF)
public/media/certificates/     certificates
public/media/code/             in-browser code viewers
code/                          Arduino sketches and MATLAB sources
.github/workflows/             GitHub Pages deployment (run manually)
```

## Deployment

The workflow publishes to GitHub Pages only when started by hand from the **Actions** tab; pushing does not publish the site.

## Contact

[Email](mailto:mohammadnabilaldaari@gmail.com) · [LinkedIn](https://www.linkedin.com/in/mohammad-nabil-al-da-ari-636635358/) · [GitHub](https://github.com/mohammednabil-mech)
