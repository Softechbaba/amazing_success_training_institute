# Amazing Success Training Institute website

React + Vite. Animations: GSAP ScrollTrigger and Lenis smooth scrolling. All 3D pictures and clips were made for this site.

    npm install
    npm run dev      # work on it
    npm run build    # makes the dist folder, upload that to any host

## Where things are
- `src/content.js`: every word on the site, plus phone, WhatsApp number, email and founder photo
- `src/Home.jsx`, `src/Programme.jsx`, `src/About.jsx`, `src/Contact.jsx`: the pages and the form
- `src/Frames.jsx`: plays the 3D sequences as you scroll
- `src/Trust.jsx`, `src/Reach.jsx`, `src/Gallery.jsx`: companies, training map, photo gallery (`src/mapdata.js` holds the map and city positions)
- `public/media`: pictures, frame sequences and clips

## Before going live
1. Add the official email in `EMAIL` (`src/content.js`).
2. Confirm +91 79052 90464 is on WhatsApp. The enquiry form opens a ready-written WhatsApp message there. To store enquiries instead, post them to your own endpoint in `submit` in `src/Contact.jsx`.
3. Confirm the figures and awards from the founder's profile.
