/* The words and pictures on this site. */

window.SITE = {

  name: "Kaetlyn D/O Nanthagopal",
  shortName: "Kaetlyn",
  role: "Aerospace Engineering (Avionics), Ngee Ann Polytechnic",
  email: "merriekaetlyn@gmail.com",
  linkedin: "https://www.linkedin.com/in/kaetlyn-nanthagopal-85512031b",
  showDraftNotes: false,

  // The line that shows when you drive up to something on an island. Keep them in this order.
  islandSigns: {
    about: ["Portfolio licence", "Suitcase: I like travelling", "Books: I like reading", "Paints: I like arts and crafts", "Laptop: I like vibe-coding", "Pilot’s headset"],
    skills: ["Certificates", "Microcontroller: my Arduino projects", "Logic chip: digital electronics", "Soldering iron and solder", "Tools: avionics maintenance practices", "Multimeter: analogue electronics", "Set square and pencil: CAD and design"],
    projects: ["RC plane design", "Fox phone holder: where it all began", "Hydraulic robot arm, made from cardboard and syringes", "Blind Match: a game made from logic chips", "Foam glider", "DriveSafe Assist", "Red Planet Outpost"],
    experience: ["The maintenance dashboard I built at SATS", "Meal tray: SATS Food Solutions", "Tuk-tuk: 22 weeks in Thailand", "Gears and spanner: maintenance", "Clipboard: writing Work Instructions", "Serving tray: hotel banquets", "Parcels: warehouse work"],
    activities: ["Drone: teaching families to fly", "Netball: National School Games", "Medals: Sports Day", "Megaphone: student leadership", "Pilot’s cap: Singapore Youth Flying Club", "Booth: NP Open House"],
    goals: ["Graduation cap: a degree in aerospace engineering", "Navigation satellite: what if its signal is lost?", "Compass: finding the way", "Globe: meeting students from around the world", "Trondheim: ISFiT 2027", "Telescope: always more to learn"],
  },

  /* ================= CHAPTER 1 ================= */
  about: {
    button: "About me",
    title: "About me",
    licence: {
      title: "Portfolio License",
      number: "No. KN-2027",                       
      photo: "media/licence-photo.png",
      name: "Kaetlyn D/O Nanthagopal",
      lines: [
        "I’m a final-year **Aerospace Engineering** student at Ngee Ann Polytechnic, specialising in **avionics**.",
        "I build software and prototypes that turn messy problems into tools people can use.",
        "What drives me is finding out *why* something isn’t working, then fixing it at the source. I like being challenged intellectually!",
        "I also like travelling, reading, doing arts and crafts, and vibe-coding!",
      ],
    },
    // The three things to see first. Use project: for a project, or chapter: for a chapter.
    highlightsTitle: "Some projects to get to know me better",
    highlights: [
      { project: "RC plane design", image: "media/projects/rc-plane-final.jpg", line: "Designed, built and flown with my team. **Grade A.**" },
      { project: "Blind Match", image: "media/projects/blind-match-my-board.jpg", line: "A game made only from logic chips. I led the hardware. **Grade A.**" },
      { chapter: "experience", title: "SATS internship", image: "media/activities/sats-certificate.jpg", line: "22 weeks in Thailand, where data quality went from about **65% to 85%**." },
    ],

    disciplineTitle: "Why avionics",
    discipline: "Avionics is where **electronics, software and navigation** meet on an aircraft. I chose it because no single subject is enough. Meteorology, navigation, electronics and programming all have to work together, and people’s safety depends on it.",
  },

  /* ================= CHAPTER 2 ================= */
  skills: {
    button: "Skills",
    title: "Skills and qualifications",
    // Each skill: name, proof (where you used it) and tags.
    // Tags: "Coursework", "Internship", "Project", "AI-assisted"
    intro: "Instead of rating myself, here’s **where I’ve used each skill**. When I code, I build with the help of AI tools and test the results myself.",
    groups: [
      { name: "Programming", skills: [
        { name: "Object-oriented programming (C#)", proof: "Best in module, grade A", tags: ["Coursework"] },
        { name: "Python and Flask", proof: "Maintenance dashboard at SATS", tags: ["Internship", "AI-assisted"] },
        { name: "HTML, CSS and JavaScript", proof: "SATS dashboard and web prototypes", tags: ["Internship", "AI-assisted"] },
        { name: "SQL (SQLite)", proof: "Database behind the SATS dashboard", tags: ["Internship", "AI-assisted"] },
      ]},
      { name: "Avionics and electronics", skills: [
        { name: "Avionics maintenance practices", proof: "Best in module, with distinction", tags: ["Coursework"] },
        { name: "Analogue electronics", proof: "Distinction in Applied Analogue Electronics", tags: ["Coursework"] },
        { name: "Digital logic and TINA simulation", proof: "Blind Match, and an A in Applied Digital Electronics", tags: ["Coursework", "Project"] },
        { name: "Arduino", proof: "DriveSafe Assist, and next Pocket Avionics", tags: ["Project"] },
      ]},
      { name: "Design and building", skills: [
        { name: "CAD", proof: "Self-taught, to pitch my RC plane design", tags: ["Project"] },
        { name: "Prototyping by hand", proof: "RC plane, gliders and hydraulic robot arm", tags: ["Project"] },
        { name: "Video editing (CapCut)", proof: "RC plane and autopilot videos", tags: ["Project"] },
      ]},
      { name: "Data and quality", skills: [
        { name: "Minitab", proof: "Best in module, Quality Systems & Analytics", tags: ["Coursework"] },
        { name: "Excel and data analysis", proof: "Maintenance and production data at SATS", tags: ["Internship"] },
        { name: "SPSS", proof: "Some experience", tags: [] },
      ]},
      { name: "Languages", skills: [
        { name: "English", proof: "Fluent", tags: [] },
        { name: "Japanese", proof: "Levels 1 and 2, grade A in both", tags: ["Coursework"] },
      ]},
    ],
    showMore: "Show more from secondary school",     // the wording on every Show more button
    showLess: "Show less",
    certificatesTitle: "Certificates",
    certificatesHint: "Select one to enlarge it.",
    certificates: [
      { group: "Engineering and academic", list: [
        { title: "Best in Avionics Maintenance Practices", by: "Ngee Ann Polytechnic", image: "media/certs/best-avionics.jpg" },
        { title: "Best in Object Oriented Programming", by: "Ngee Ann Polytechnic", image: "media/certs/best-oop.jpg" },
        { title: "Best in Quality Systems & Analytics", by: "Ngee Ann Polytechnic", image: "media/certs/best-quality.jpg" },
        { title: "Director’s List, October 2025", by: "Ngee Ann Polytechnic", image: "media/certs/directors-list-oct-2025.jpg" },
        { title: "Director’s List, April 2025", by: "Ngee Ann Polytechnic", image: "media/certs/directors-list-apr-2025.jpg" },
        { title: "Director’s List, April 2024", by: "Ngee Ann Polytechnic", image: "media/certs/directors-list-apr-2024.jpg" },
        { title: "Edusave Certificate of Academic Achievement", by: "Ministry of Education, 2025", image: "media/certs/edusave-2025.jpg" },
      ]},
      { group: "Flying, hackathons and overseas", list: [
        { title: "Basic Flying Course Phase 1", by: "Singapore Youth Flying Club, 2025", image: "media/certs/flying-course.jpg" },
        { title: "NASA Space Apps Challenge", by: "Participant, 2026", image: "media/certs/nasa-space-apps.jpg" },
        { title: "Overseas Immersion Program", by: "UEH University, Vietnam, 2024", image: "media/certs/vietnam-immersion.jpg" },
      ]},
      // more: true  folds this group away until someone presses Show more
      { group: "Secondary school", more: true, list: [
        { title: "Top in Design & Technology and Art", by: "Woodlands Ring Secondary School", image: "media/certs/top-dt-art.jpg" },
        { title: "Design Award, handphone holder", by: "Woodlands Ring Secondary School, 2021", image: "media/certs/design-award.jpg" },
        { title: "School Values Award: Responsibility", by: "Woodlands Ring Secondary School", image: "media/certs/school-values.jpg" },
        { title: "Top in Standard, Secondary 1", by: "Woodlands Ring Secondary School, 2020", image: "media/certs/top-in-standard.jpg" },
        { title: "Top in English Language", by: "Woodlands Ring Secondary School, 2020", image: "media/certs/top-in-english.jpg" },
        { title: "Principal’s Book Prize", by: "Woodlands Ring Secondary School, 2020", image: "media/certs/principals-book-prize.jpg" },
        { title: "Student Councillor (Senior)", by: "Woodlands Ring Secondary School", image: "media/certs/senior-councillor.jpg" },
        { title: "Edusave Merit Bursary", by: "Ministry of Education, 2021", image: "media/certs/merit-bursary.jpg" },
      ]},
    ],
    qualificationsTitle: "Qualifications",
    qualifications: [
      ["2024 to 2027", "**Diploma in Aerospace Engineering (Avionics)**, GPA 3.898 out of 4.0"],
      ["2025", "**Minor in Global Readiness**, completed"],
      ["2024", "**BizSAFE Level 2**"],
      ["2023", "**GCE O Level**, Woodlands Ring Secondary School"],
      ["In progress", "Certificate in Advanced Engineering Mathematics"],
    ],
  },

  /* ================= CHAPTER 3 =================
     The project selector. Each { ... } block is one project.

     summary   the short text on its card
     media     photos, slides and videos, shown in this order. The first photo is the card picture.
                 { image: "media/projects/name.jpg", caption: "What it shows" },
                 { video: "media/projects/name.mp4", caption: "Test run" },
                 { youtube: "https://youtu.be/XXXXXXXXXXX" },
               Add  tall: true  to an upright phone video.
               For slides, download them from Canva as JPG or PNG and add each one as an image.
     details   the rows you see after opening the project: ["Label", "Text"],
     icon      the sticker used until there is a photo:
               plane, headset, horizon, prop, sock, drone, compass, chip, pad, arm, bird
  */
  projects: {
    button: "Projects",
    title: "Projects",
    hint: "Choose a project to open it. Use the side arrows to see the next one.",
    // The little fox on the dashboard. Clicking it opens this project.
    dashboard: { project: "Fox handphone holder", label: "where it all began", next: "See what I built next", back: "Back to the flight deck" },
    categories: [

      /* ---------- ACADEMIC ---------- */
      { name: "Academic", list: [
        {
          title: "RC plane design",
          tag: "Group project, Aerial System Design and Integration (ASDI)",
          icon: "plane",
          summary: "A balsa wood and foam RC plane, from first sketches to a successful flight. I taught myself CAD to pitch my own design.",
          media: [
            { image: "media/projects/rc-plane-final.jpg", caption: "Our finished plane" },
            { video: "media/projects/rc-plane-flight.mp4", image: "media/projects/rc-plane-flight.jpg", caption: "Final flight test, circling a tether pole. Part of the clip is sped up." },
            { image: "media/projects/rc-plane-my-design.jpg", caption: "The design I pitched, and the first CAD model I ever made. The group built a different design." },
            { image: "media/projects/rc-plane-design.jpg", caption: "The final design" },
            { image: "media/projects/rc-plane-build.jpg", caption: "Dimensions and fabrication" },
            { image: "media/projects/rc-plane-wiring.jpg", caption: "Wiring plan" },
            { image: "media/projects/rc-plane-controls.jpg", caption: "Connecting the control surfaces" },
            { image: "media/projects/rc-plane-reinforcement.jpg", caption: "Reinforcing the weak side with thicker balsa" },
            { image: "media/projects/rc-plane-airworthiness.jpg", caption: "How the project mirrored airworthiness requirements" },
            { image: "media/projects/rc-plane-certification.jpg", caption: "Our simulated certification process, from design approval to final acceptance" },
          ],
          details: [
            ["Problem solved", "Design, build and fly a remote-controlled plane **under 250 g with a wingspan within 0.78 m**."],
            ["Tech stack", "CAD, balsa wood body and tail, foam wings, DC motor, battery, servo motors, RC electronics, CapCut"],
            ["My role", "Helped choose and prototype the design, **illustrated the final idea**, worked on the build, made the slides and edited the video. I also researched the Singapore Airworthiness Requirements (SARs) and certifications."],
            ["Going further", "CAD wasn’t required. I **taught myself** so I could pitch my own design properly and write a better report."],
            ["My pitch", "Inspired by the Airbus A350 and Boeing 787-10: a 78 cm wingspan with raked tips, about 15° of sweep and about 3° of dihedral. **The group chose a different design**, and I helped bring that one to life."],
            ["Group’s final design", "Inspired by the Xi’an MA60: a high-mounted trapezoidal wing with an aspect ratio of about 7.4, winglets canted at about 35°, a conventional tail and a slender 4.4 cm fuselage."],
            ["Issues faced", "The plane **stalled** because the battery sat too close to the middle. It also leaned to one side, and the control rods were the wrong length. Under time pressure, we made some rushed building decisions that not everyone agreed with."],
            ["How we solved it", "We **moved the battery to the nose** to bring the centre of gravity forward, reinforced the weak side with thicker balsa, turned the rudder servo and trimmed the control rods. We also agreed to talk calmly and decide together before building."],
            ["Outcome", "It took off, flew and landed in our final test, and I got a **Grade A** in the module."],
          ],
        },
        {
          title: "Blind Match",
          tag: "Group project, Applied Digital Electronics (ADEL)",
          icon: "pad",
          summary: "A blackjack-style game built entirely from logic chips, with no microcontroller. I led the group in building the hardware.",
          media: [
            { image: "media/projects/blind-match-my-board.jpg", caption: "My board, the dealer, showing a target of 12" },
            { image: "media/projects/blind-match-boards.jpg", caption: "All three boards wired together" },
            { image: "media/projects/blind-match-tina.jpg", caption: "The dealer circuit, simulated in TINA" },
          ],
          details: [
            ["Problem solved", "Build a working game within a limited number of chips, showing how randomness, decisions, arithmetic and comparison work in digital logic."],
            ["How to play", "The dealer board picks a target from 10 to 15. You choose whether to add a **hidden dice value** to your total. Match the target exactly to win, but go over it and you’re out."],
            ["Tech stack", "TINA circuit simulation, 74-series logic (counters, registers, adders, a comparator and gates), 7-segment displays, breadboards"],
            ["My role", "**Led the group in building the hardware.** I built the dealer board, then combined and troubleshot all three boards in TINA. I also listened to everyone’s ideas, and we used mine with parts drawn from theirs."],
            ["Issues faced", "Showing the player’s total on a 7-segment display would have **gone over our chip limit**. The automatic reset after a win also didn’t work, and we had wrong connections and faulty wiring along the way."],
            ["How we solved it", "We showed the total in **binary on four LEDs** instead, and added a manual reset switch. My group relied on me to trace the wiring faults and correct them."],
            ["Outcome", "**Grade A** in Applied Digital Electronics."],
          ],
        },
        {
          title: "DriveSafe Assist",
          tag: "Group project, Fundamental Electronic & Electrical Skills (FEES)",
          icon: "chip",
          summary: "A clip-on bike device that helps delivery riders see, be seen and avoid obstacles in Singapore’s tight, dim pathways.",
          media: [
            { image: "media/projects/drivesafe-solution.jpg", caption: "The idea: a smart light for delivery riders" },
            { image: "media/projects/drivesafe-concept.jpg", caption: "My concept drawing, showing each part and how it fits on a bike" },
            { image: "media/projects/drivesafe-components.jpg", caption: "Inputs and outputs" },
            { image: "media/projects/drivesafe-site-visit.jpg", caption: "The kind of narrow, dim paths riders deal with" },
          ],
          details: [
            ["Problem solved", "How might we keep delivery riders safe in dark, crowded areas, and make them easier for pedestrians to notice? We interviewed a delivery rider with over three years of experience to understand the problem."],
            ["How it works", "A light sensor **switches the light on in the dark**, an ultrasonic sensor **detects obstacles**, and a buzzer **alerts pedestrians**. A push button lets the rider trigger it by hand."],
            ["Tech stack", "Arduino, light-dependent resistor (LDR), ultrasonic sensor, servo motor, LED, buzzer, push button"],
            ["My role", "Helped come up with the idea, **troubleshoot the Arduino**, build the draft prototype, and make the slides and video."],
            ["Issue faced", "Everyone had different ideas, and we struggled to merge them into one good project."],
            ["How I solved it", "I **drew the idea with all its components**, so we could discuss the same thing. Communicating better and focusing on safety and simplicity brought us to an agreement."],
            ["Outcome", "A simple, low-cost safety concept with a draft prototype, designed around what a real rider told us and the paths we saw."],
          ],
        },
        {
          title: "Glider design",
          tag: "Group project, Aerospace Fundamentals, 2025",
          icon: "plane",
          summary: "We set out to beat an A380 model glider with our own design. Ours flew about 55% further.",
          media: [
            { image: "media/projects/glider-balsa.jpg", caption: "Our balsa wood glider, with Blu Tack on the nose for balance" },
            { video: "media/projects/glider-centre-of-gravity.mp4", image: "media/projects/glider-centre-of-gravity.jpg", caption: "My part of the presentation: centre of gravity" },
            { image: "media/projects/glider-foam.jpg", caption: "The foam glider I built, beside our balsa glider and the A380 model’s wings" },
            { video: "media/projects/glider-foam-flight.mp4", image: "media/projects/glider-foam-flight.jpg", caption: "The foam glider in flight (slow motion)" },
            { image: "media/projects/glider-results.jpg", caption: "Test results: A380 model and our balsa glider, three flights each" },
            { image: "media/projects/glider-a380-baseline.jpg", caption: "Where we started: a 1:281 scale Airbus A380 model" },
            { image: "media/projects/glider-photo.jpg", caption: "The finished balsa glider" },
          ],
          details: [
            ["Problem solved", "Design a glider that flies further than a scale model of the Airbus A380."],
            ["Tech stack", "Balsa wood, foam, flight calculations, timed flight tests"],
            ["My role", "**Did the prototyping and built the extra foam glider.** I also helped with the calculations, building measurements, design drafts and flight tests, and presented the section on centre of gravity."],
            ["Issues faced", "Our glider **kept stalling because it was tail-heavy**. It was also hard to keep everyone in the group equally involved."],
            ["How I solved it", "We added Blu Tack to the nose to move the centre of gravity forward, and retested until it glided steadily. To keep everyone included, I **shared updates, checked in and handed out clear tasks**."],
            ["Outcome", "The average flight went from **11.7 m to 18.1 m**, and average speed from 3.25 to 4.85 m/s."],
            ["My reflection", "I learnt how much small changes in weight and shape affect flight. In our tests, my foam glider’s higher aspect ratio gave a slower but longer and steadier glide. *Seeing theory work in something I’d built gave me confidence and patience in hands-on design.*"],
          ],
        },
        {
          title: "Aircraft autopilot video",
          tag: "Pair project, Aerospace Fundamentals",
          icon: "horizon",
          summary: "A six-minute guide to the autopilot in a Cessna, which I flew and recorded in Microsoft Flight Simulator.",
          media: [
            { video: "media/projects/autopilot-video.mp4", image: "media/projects/autopilot-modes.jpg", caption: "The full video" },
            { image: "media/projects/autopilot-storyboard-panel.jpg", caption: "Storyboard: the autopilot panel" },
            { image: "media/projects/autopilot-storyboard-heading.jpg", caption: "Storyboard: heading mode" },
          ],
          details: [
            ["Problem solved", "Explain what each autopilot control does, and show it working in flight."],
            ["Tech stack", "Microsoft Flight Simulator, storyboarding, CapCut"],
            ["My role", "**Led most of the project:** research, background story, 11-scene storyboard, flying, recording and editing."],
            ["What it covers", "Altitude and vertical speed selection, then all five modes: **heading, GPS navigation, approach, back course and altitude hold**. It shows a climb at 500 ft/min, a descent at 700 ft/min, and disconnecting the autopilot at about 200 ft to land by hand."],
            ["Issue faced", "At first I couldn’t get some autopilot functions to work in the simulator."],
            ["How I solved it", "I patiently researched the **aircraft type, its components and how each function is used**, then tested until it behaved as intended."],
            ["Outcome", "Every mode is demonstrated in flight, with a clear reminder that the pilot stays responsible at all times."],
          ],
        },
        {
          title: "Fox handphone holder",
          tag: "Where it all began: Design and Technology, Secondary 2, 2021",
          icon: "prop",
          summary: "A wooden phone holder shaped like a fox. It won my secondary school’s Design Award and got me into designing and building things.",
          media: [
            { image: "media/fox-holder.jpg", caption: "The finished holder, with the LED eye" },
            { image: "media/projects/fox-sketch.jpg", caption: "My design sketch, and the finished holder from the side" },
          ],
          details: [
            ["How it works", "The head is **retractable**, so it pushes down onto the phone to hold it in place. At the back there’s a small compartment, made to fit things like AirPods."],
            ["My firsts", "It was the first time I made something out of wood, using machines to carve it. It was also my **first time soldering**, to make the LED in the eye light up."],
            ["Outcome", "Won the **Design Award 2021**, in recognition of my design journalling."],
            ["Why it matters to me", "This is where I found out that I’m good at design and technology, and that I enjoy it."],
          ],
        },
      ]},

      /* ---------- PERSONAL ---------- */
      { name: "Personal", list: [
        {
          title: "Red Planet Outpost",
          tag: "NASA Space Apps Challenge, 2026",
          icon: "compass",
          summary: "An educational game that helps kids understand how hard it is to plan operations on Mars.",
          media: [
            { image: "media/red-planet-outpost.jpg", caption: "The first Martian day" },
          ],
          demo: "game/index.html",                   // opens inside the page
          details: [
            ["Goal", "Help kids **understand and appreciate** the difficulties of planning Mars operations."],
            ["How it works", "Keep four astronauts alive by deciding where limited solar power goes."],
            ["My role", "Helped come up with the idea, **researched NASA’s Mars operations**, and worked on the AI-assisted building."],
            ["How we made it", "My team chose the concept, levels and trade-offs, tested every version, and built it with AI assistance."],
          ],
        },
        {
          title: "Hydraulic robot arm",
          tag: "Personal project",
          icon: "arm",
          summary: "A moving robot arm made from cardboard, syringes and water. It’s the build I’m most proud of.",
          media: [
            { image: "media/projects/robot-arm.jpg", caption: "The arm and its control board" },
            { video: "media/projects/robot-arm.mp4", image: "media/projects/robot-arm-moving.jpg", tall: true, caption: "It moves!" },
            { image: "media/projects/robot-arm-labelled.jpg", caption: "How it’s put together" },
          ],
          details: [
            ["What it is", "A working robot arm with a claw and a rotating base."],
            ["Materials", "Cardboard, popsicle sticks, BBQ sticks, 10 ml syringes, tubing, wire, an old battery and a lot of hot glue"],
            ["How it works", "Levers on a control board press syringes filled with water. The water **pushes the matching syringes on the arm**, which makes it move. An old battery acts as the pole that the base rotates on."],
            ["Issue faced", "I didn’t have the right materials for the claw."],
            ["How I solved it", "I kept trying, and got it working with **only BBQ sticks and wire**."],
            ["Outcome", "It moves, using only household and craft materials."],
            ["What I learnt", "Not everything will be readily available to me, so I learnt to **find alternatives** while keeping the system *reliable and functional*. That’s a big part of being an engineer."],
          ],
        },
      ]},

      /* ---------- UPCOMING ----------
         stages are the steps of the project. now is the step you are on: 1 is the first. */
      { name: "Upcoming", list: [
        {
          title: "Biomimicry navigation",
          tag: "Research and digital prototyping",
          icon: "bird",
          summary: "Exploring how the ways animals navigate could be applied to commercial aircraft.",
          media: [],
          stages: ["Research and digital prototype", "Working prototype", "Testing"],
          now: 1,
          details: [
            ["The idea", "Animals cross long distances without satellites. I want to find out **which of their methods could help commercial aircraft navigate**."],
            ["Why it matters", "Satellite signals can be jammed, blocked or lost, and an aircraft still has to know where it is."],
            ["Where I am now", "Researching, and planning a digital prototype."],
          ],
        },
        {
          title: "Pocket Avionics",
          tag: "Research and digital prototyping",
          icon: "horizon",
          summary: "A mini cockpit display on a keychain, and my way into Arduino projects.",
          media: [],
          stages: ["Research and digital prototype", "Electronics", "Keychain build"],
          now: 1,
          details: [
            ["The idea", "A **keychain-sized cockpit display** you’ll be able to fly by tilting it."],
            ["Goal", "Explore Arduino projects and get better at electronics by building something I’d want to carry around."],
            ["Where I am now", "Starting with a digital prototype, so I can get the display and controls right before I build any hardware."],
          ],
        },
      ]},
    ],
  },

  /* ================= CHAPTER 4 ================= */
  experience: {
    button: "Experience",
    title: "Experience",
    internshipTitle: "Engineering internship",
    internships: [
      {
        company: "SATS Food Solutions (Thailand) Co., Ltd.",
        logo: "media/logos/sats.png",
        role: "Engineering Intern",
        dates: "March to August 2026",
        points: [
          "I **built a maintenance dashboard** that pulls separate Excel and CSV files into one place.",
          "I noticed the repair times didn’t make sense, so I **found out why** and created a severity framework together with the staff.",
          "After that, our data-entry quality score **went up from about 65% to 85%** between May and July 2026.",
        ],
        stack: ["Python", "Flask", "SQLite", "JavaScript", "HTML and CSS"],
        challengesTitle: "Challenges and how I overcame them",
        challenges: [
          // [the challenge, what I did about it]
          ["Language barrier", "Many of my colleagues spoke Thai, and I was hesitant to ask them to repeat themselves. So I picked up **basic Thai**, used translation apps, kept my questions short and showed things visually. It got a lot easier after that!"],
          ["Repair data that didn’t add up", "Some repair times came out negative. I thought my code was wrong and kept checking it, but the problem was how the records were keyed in. I came up with a severity framework, then **changed it after hearing from the staff** who would actually use it."],
          ["Making the dashboard reliable", "If a file failed to load, the dashboard could show old and new data mixed together. I moved everything into one database, then **made it fail on purpose** to make sure it would still keep the last correct data."],
        ],
        gainedTitle: "Skills I gained",
        gained: [
          ["Adaptability", "I lived and worked in a new country for 22 weeks, and enjoyed getting to know the culture."],
          ["Technical knowledge", "I learnt how databases and maintenance data work, and why testing matters."],
          ["Communication", "I wrote Work Instructions and worked with people who spoke a different language."],
          ["Presentation", "I presented my maintenance findings to my supervisors."],
        ],
        learntTitle: "What I learnt",
        learnt: "I used to think that asking for help meant I hadn’t tried hard enough. Now I try to figure things out first, then ask a clear question about where I’m stuck. I also learnt to *fix the cause and not just the result*, and to listen to the people who will be using what I make.",
        photos: [
          { image: "media/activities/sats-certificate.jpg", caption: "Receiving my internship certificate", sticker: "wings", me: [67, 25] },
          { image: "media/activities/sats-songkran.jpg", caption: "Celebrating Songkran at work", sticker: "suitcase", me: [56.5, 31] },
          { image: "media/activities/sats-gift.jpg", caption: "A gift from the SATS team", sticker: "cloud", me: [59, 27] },
        ],
      },
    ],
    otherTitle: "People and service roles",
    otherIntro: "I’ve worked part-time since I was 16. These jobs taught me to *communicate clearly*, stay calm when it’s busy, and do well in whatever role I’m given.",
    other: [
      { role: "Banquet server and event assistant", place: "Hotels across Singapore, via agencies", dates: "Since November 2022", skill: "Set up, served and cleared for weddings, buffets and large events. I’ve also supported mascots at public events and helped visitors at an interactive art gallery." },
      { role: "Warehouse assistant", place: "Shopee", dates: "September to October 2025", skill: "Picked, packed and sorted products in a warehouse, accurately and on time." },
      { role: "Seasonal retail staff", place: "Marks & Spencer", dates: "November to December 2023", skill: "Handled cashiering, restocking and customer service through the Christmas rush." },
    ],
    otherPhotos: [
      { image: "media/activities/mascot.jpg", caption: "On the job as a mascot assistant", sticker: "headset", focus: "50% 30%", me: [80, 26] },
    ],
  },

  /* ================= CHAPTER 5 ================= */
  activities: {
    button: "Activities",
    title: "Extracurriculars",
    /* Photos: { image, caption, sticker }.  Add  wide: true  for group photos.
       me: [50, 20]  draws a "me!" arrow. The tip lands 50% across and 20% down.
       Stickers: plane, paper, cloud, ticket, wings, suitcase, tower, headset,
       horizon, prop, sock, drone, compass, bird */
    // Anything inside older: { } stays folded until someone presses Show more.
    sections: [
      { name: "Volunteering and mentoring", sticker: "drone", list: [
        ["2026", "MSF ComLink+ Celebrates, Organising Committee", "Helped organise this community outreach event with the AEG Club. I was **one of two student volunteers** running the drone station, where we taught children and their parents to fly."],
        ["2025", "Aerobot Challenge, Student Leader", "Guided participants during their school training, then helped with drone handling and score keeping on competition day."],
        ["2025", "Freshman Orientation, Student Leader", "Completed leadership training, then ran the School of Engineering’s orientation activities with a team. I answered freshmen’s questions and helped them settle in."],
      ], photos: [
        { image: "media/activities/comlink.jpg", caption: "Running the drone station at MSF ComLink+ Celebrates", sticker: "drone", wide: true, me: [79, 30] },
        { image: "media/activities/orientation.jpg", caption: "Freshman Orientation", sticker: "paper", wide: true, me: [70.5, 29] },
      ], older: { list: [
            ["2020 to 2023", "Values in Action, 27 hours", "Packed and gave oranges to neighbours each Chinese New Year, raised funds for the SPCA, and joined a project on caring for migrant workers."],
        ], photos: [
        ]}},
      { name: "Leadership", sticker: "tower", list: [
        ["2026", "Booth Leader, NP Open House", "Led the Aerospace Engineering booth and introduced the course to visitors. I was also a student leader for the management walkabout."],
        ["2026", "Student Presenter, Early Admissions Exercise", "Presented for the School of Engineering and shared my admissions experience. I also **reviewed portfolios** for secondary school students who wanted to show me theirs, and encouraged a few who needed more confidence. By the end of our conversations, they were more determined and enthusiastic. My story was featured on the course poster."],
        ["2025 to 2026", "Events Sub-Committee, The Christieara Council", "Planned and ran events for students in The Christieara Programme, NP’s talent development programme."],
      ], photos: [
        { image: "media/activities/eae-poster.jpg", caption: "My story on NP’s Early Admissions Exercise poster", sticker: "wings", wide: true },
        { image: "media/activities/open-house-cockpit.jpg", caption: "In the cockpit at Open House", sticker: "headset", me: [36, 9] },
        { image: "media/activities/open-house-camera.jpg", caption: "Open House, January 2026", sticker: "cloud", me: [59, 58] },
      ], older: { list: [
            ["2022", "Head of Operations Team, Secondary 2 Camp", "Planned the activities with teachers and teammates, looked after student safety, and trained the facilitators on their duties."],
            ["2021 to 2023", "Student Councillor", "Started as a Junior Councillor and was appointed Senior. I took on morning gate and pledge duties, and completed four leadership workshops."],
        ], photos: [
            { image: "media/activities/councillor.jpg", caption: "Appointed Senior Student Councillor", sticker: "compass", me: [72, 22] },
        ]}},
      { name: "Hackathons", sticker: "chip", list: [
        ["2026", "NASA Space Apps Challenge", "Designed *Red Planet Outpost* with my team, a game that teaches children about surviving on Mars using real Mars data. You can play it in Projects."],
        ["2026", "Nebula X Hackathon", "Worked in a team to build software that predicts when equipment needs maintenance, using real data, machine learning and Google Cloud."],
      ], photos: [
        { image: "media/activities/nebula-x.jpg", caption: "Nebula X Hackathon", sticker: "ticket", focus: "50% 60%" },
      ]},
      { name: "Flying and sport", sticker: "plane", list: [
        ["2025", "Singapore Youth Flying Club", "Completed Basic Flying Course Phase 1, which covered ground school, simulator sessions and **real flying sorties**."],
      ], photos: [
        { image: "media/activities/flying-club.jpg", caption: "At the Singapore Youth Flying Club", sticker: "prop", wide: true, me: [55.3, 51.5] },
      ], older: { list: [
            ["2022", "Sports Day, 200m silver", "Represented my class in the 200m race and came second. The next year I ran the 400m and the girls’ relay."],
            ["2020 to 2023", "Netball", "Played from Secondary 1 to 4, and represented my school in the National School Games for three years, in the C and B Divisions."],
        ], photos: [
            { image: "media/activities/sports-day.jpg", caption: "Sports Day, with our medals", sticker: "wings", me: [71.5, 49] },
            { image: "media/activities/netball.jpg", caption: "With my netball team at OCBC Arena", sticker: "paper", me: [18.5, 60] },
        ]}},
    ],
  },

  /* ================= CHAPTER 6 ================= */
  goals: {
    button: "Goals",
    title: "Future goals",
    statement: "I want to be able to fly, and to understand the *systems and operations* behind every flight. I also want to contribute to them, by designing systems people can trust when conditions are at their worst. What I love about aviation is that there is always more to learn, about the industry and about myself. I want to keep learning, and be part of the industry by helping it develop.",
    workTitle: "The problem I want to work on",
    work: "**Aircraft rely heavily on GNSS, the satellite signals behind GPS.** Those signals can be jammed, blocked or lost. I want to explore how biomimicry, learning from the way animals find their way, could help commercial aircraft navigate without depending on them.",
    workProject: "Biomimicry navigation",          // the button opens this project
    upcomingTitle: "Upcoming commitments",
    upcoming: [
      ["11 to 21 February 2027", "ISFiT 2027, Trondheim, Norway", "Joining students from around the world at the International Student Festival in Trondheim. This year’s theme is *Changing Winds*."],
    ],
    attitudeTitle: "How I work",
    attitude: [
      ["Curious", "I find out *why* something isn’t working before I try to fix it."],
      ["Resourceful", "When I don’t have the right materials or skills, I find another way. I taught myself CAD, and built a robot arm from cardboard and syringes."],
      ["Dependable", "I see things through when it gets busy, and keep my team updated and involved."],
    ],
    ctaTitle: "Let’s talk",
    ctaText: "If you’re looking for a scholar who builds things and sees them through, I’d love to hear from you.",
    cv: "",                                          // e.g. "media/Kaetlyn-CV.pdf" adds a Download CV button
  },
};
