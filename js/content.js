/* ==========================================================================
   CONTENT: edit this file to change what the portfolio says.
   Sources: Zein's CV, github.com/znxaz and reinit.it.com.
   Images live in assets/img/. Replace the placeholder files or change the paths here.
   Style rule for copy: plain sentences, no em dashes, no emoji, no buzzwords.
   ========================================================================== */

window.PORTFOLIO = {
  name: "Zein Azzam",
  shortName: "Zein",
  role: "Web & mobile developer, IT technician",
  tagline: "Developer and IT technician in Damour, Lebanon.",
  location: "Damour, Lebanon",
  email: "zein.azzam@outlook.com",
  photo: "assets/img/zein.jpg",
  avatar: "assets/img/zein-avatar.jpg",
  resumeFile: "",                    // e.g. "assets/Zein-Azzam-CV.pdf" (leave out the phone number)

  socials: [
    { label: "GitHub", url: "https://github.com/znxaz" },
    { label: "Up for Grabs", url: "https://upforgrabsapp.com" },
    { label: "Reinit", url: "https://reinit.it.com" }
  ],

  bio: [
    "I'm Zein. I build websites and mobile apps, and I fix computers.",
    "I've done web development for four years: front ends and dashboards in React, Next.js and Angular, and backends in NestJS, .NET and Firebase. For the past year I've also built mobile apps with React Native and Expo.",
    "On the hardware side, I work as an IT technician at Tech Dragon LB and run Reinit, my own laptop repair business.",
    "I studied Computer Science at Beirut Arab University and spent a semester at Sapienza in Rome on Erasmus+."
  ],

  facts: [
    ["Based in", "Damour, Lebanon"],
    ["Web", "4 years"],
    ["Mobile", "1 year, React Native + Expo"],
    ["Studied", "B.S. Computer Science, BAU"]
  ],

  /* News window: newest first is automatic (sorted by date).
     date: "YYYY-MM-DD", "YYYY-MM" or "YYYY". body: paragraphs. link is optional. */
  news: [
    {
      id: "portfolio", date: "2026-12-09", title: "New portfolio",
      body: [
        "This site replaces my old WordPress portfolio. It's plain HTML, CSS and JavaScript, with no framework and no build step.",
        "The code is on GitHub if you want to look at how the windows work."
      ],
      link: { url: "https://github.com/znxaz/znxaz.github.io", label: "View the code" }
    },
    {
      id: "git-workshop", date: "2026-12-03", title: "Git and GitHub workshop at BAU",
      body: [
        "I ran a five-day Git and GitHub workshop at Beirut Arab University for about 50 students. It ran Wednesday to Friday, 25 to 27 November, then Wednesday and Thursday, 2 and 3 December.",
        "Most of them started as beginners. We began with how Git works: commits, the staging area, branches and history. Then everyone set Git up on their own laptop.",
        "For practice they used a browser-based Git lab I built for the course. It shows the same output real Git does, so nothing looks different when they move to a terminal.",
        "By the end they were working in teams on a shared project on GitHub. The aim was for each of them to leave able to use Git and GitHub on their own, and to understand what the commands are doing."
      ]
    },
    {
      id: "erasmus-day", date: "2026-12-03", title: "Speaking at Erasmus+ Day at BAU",
      body: [
        "On Thursday 3 December I spoke at Erasmus+ Day at Beirut Arab University.",
        "I talked about my exchange semester at Sapienza University of Rome in 2025, for students who are thinking of applying."
      ]
    },
    {
      id: "pitch", date: "2026-11", title: "Pitching Up for Grabs at Pitch. Connect. Invest.",
      body: [
        "In November I pitched Up for Grabs at Pitch. Connect. Invest., an event Berytech organised with the Kingdom of the Netherlands on the Beirut waterfront. It opened Global Entrepreneurship Week 2026 in Lebanon.",
        "Eleven startups pitched. The audience was a few hundred people: founders, investors, government ministers, and the Dutch and US ambassadors.",
        "I presented the app, where restaurants, bakeries and cafes sell their end-of-day surplus as discounted bags. After the pitches I talked with investors, officials and politicians about Up for Grabs."
      ],
      link: { url: "https://upforgrabsapp.com", label: "Visit upforgrabsapp.com" }
    },
    {
      id: "techdragon", date: "2026-07", title: "Started at Tech Dragon LB",
      body: ["In July I started as an IT technician at Tech Dragon LB."]
    },
    {
      id: "reinit", date: "2026-02", title: "Started Reinit",
      body: [
        "In February I started Reinit, a laptop repair business. It repairs and upgrades laptops, recovers data, and buys and sells used machines."
      ],
      link: { url: "https://reinit.it.com", label: "Visit reinit.it.com" }
    },
    {
      id: "erasmus", date: "2025", title: "Erasmus+ semester in Rome",
      body: ["I spent a semester at Sapienza Università di Roma on an Erasmus+ exchange."]
    }
  ],

  /* Skills are shown in the "System Properties" window (My Computer icon). */
  system: {
    summary: [
      ["Developer", "Zein Azzam"],
      ["Focus", "Web & mobile apps"],
      ["Experience", "4 years web, 1 year mobile"],
      ["Location", "Damour, Lebanon"],
      ["Education", "B.S. Computer Science, Beirut Arab University"],
      ["Exchange", "Erasmus+, Sapienza Università di Roma"]
    ],
    software: [
      ["Mobile", "React Native, Expo, EAS, Firebase"],
      ["Languages", "TypeScript, JavaScript, SQL, PHP"],
      ["Web", "Next.js, React, Angular, HTML, CSS"],
      ["Backend", "NestJS, Node.js, .NET, Firebase Cloud Functions"],
      ["Databases", "Firestore, PostgreSQL, MySQL, MSSQL"],
      ["Infrastructure", "Docker, AWS EC2/S3, SSL setup"],
      ["Other", "Git, Metabase, App Store & Play Store releases, SEO"]
    ],
    hardware: [
      ["Repair", "Laptop and PC repair, component replacement, chassis swaps"],
      ["Builds", "Custom PC builds, refurbishment"],
      ["Software", "OS installs, drivers, maintenance"],
      ["Diagnostics", "HWiNFO, CrystalDiskInfo, CrystalDiskMark, stress testing"],
      ["Sourcing", "Network of parts suppliers and board-level repair techs across Lebanon"]
    ]
  },

  /* Each project picks its own sections. A section can have:
     p: [paragraphs]   list: [bullets]   stats: [[number, label], ...] */
  projects: [
    {
      id: "ufg", title: "Up for Grabs", year: "2024 - now", type: "Mobile app",
      role: "Founder and developer", thumb: "assets/img/project-ufg.svg", link: "https://upforgrabsapp.com", play: "", repo: "",
      stack: ["React Native", "Expo", "Firebase", "Cloud Functions", "Next.js"],
      summary: "Food businesses sell end-of-day surplus as discounted bags. On Google Play.",
      sections: [
        { h: "The app", p: ["Restaurants, bakeries and cafes bag up the food they have left at the end of the day and list it in the app at a lower price. Customers reserve a bag, then show a code to pick it up. Businesses run their side from a Next.js web dashboard that can do everything the vendor app does. It's made in Lebanon and is on Google Play."] },
        { h: "What I built", list: [
          "The reservation flow: concurrent bookings, automatic expiry, coupon checks, pickup verification and cancellations",
          "A real-time dashboard for restaurants",
          "20+ Cloud Functions, role-based auth, payments and fraud detection",
          "Maps with clustering, deep links, universal links and custom animations",
          "AI content moderation, analytics, crash monitoring and live chat support"
        ] },
        { h: "By the numbers", stats: [["26", "screens"], ["33", "reusable components"], ["171", "automated tests"], ["4", "languages"], ["5", "partner restaurants"], ["50+", "beta testers"]] },
        { h: "Security", p: ["I found and patched a checkout price manipulation exploit, along with other security vulnerabilities."] },
        { h: "How I used AI", p: ["I used Claude Code for repetitive, high-volume tasks and reviewed everything it produced by hand."] }
      ]
    },
    {
      id: "medport", title: "Medical e-Portfolio", year: "", type: "Senior project, BAU",
      role: "", thumb: "assets/img/project-medport.svg", link: "", repo: "",
      stack: ["Angular", ".NET", "Docker", "MSSQL"],
      summary: "A platform for hospital residents and faculty to track training progress.",
      sections: [
        { p: ["An e-portfolio platform built for the Faculty of Medicine at Beirut Arab University. Residents and faculty use it to track training progress and competencies."] }
      ]
    },
    {
      id: "metabase", title: "KPI Dashboard", year: "", type: "Freelance, backend",
      role: "Backend developer", thumb: "assets/img/project-metabase.svg", link: "", repo: "",
      stack: ["Metabase", "PostgreSQL", "SQL", "Odoo"],
      summary: "Replaced manual Excel reporting with a Metabase dashboard.",
      sections: [
        { h: "The problem", p: ["Reporting for the client ran on manual Excel workflows built from large administrative records."] },
        { h: "What I did", list: [
          "Built a Metabase dashboard on the PostgreSQL database behind their Odoo system",
          "Wrote the SQL that derives each KPI from the raw records",
          "Added date filters and user segmentation, and documented the query logic"
        ] }
      ]
    },
    {
      id: "spa", title: "SPA Framework", year: "", type: "Framework, no libraries",
      role: "", thumb: "assets/img/project-spa.svg", link: "", repo: "",
      stack: ["PHP", "JavaScript", "MySQL", "Docker"],
      summary: "A single-page app framework written from scratch.",
      sections: [
        { p: ["A single-page application framework with client-side routing, dynamic CSS management and component rendering. No libraries, just PHP, JavaScript, HTML, CSS and MySQL, running in Docker."] }
      ]
    },
    {
      id: "fridge", title: "Fridge Inventory", year: "2025", type: "HCI coursework, Sapienza",
      role: "", thumb: "assets/img/project-fridge.svg", link: "", repo: "",
      stack: ["Mobile", "AI recipe suggestions", "User testing"],
      summary: "Tracks what's in your fridge and suggests recipes from it.",
      sections: [
        { p: ["A fridge inventory app that suggests recipes based on the ingredients you already have. I made it for the Human-Computer Interaction course at Sapienza during my Erasmus+ semester, and it was tested with real users."] }
      ]
    },
    {
      id: "rust", title: "Rust Compiler", year: "2024", type: "University project",
      role: "CMPS445, Beirut Arab University", thumb: "assets/img/project-rust.svg", link: "", repo: "https://github.com/znxaz/RustCompiler",
      stack: ["Compilers", "Rust"],
      summary: "A Rust compiler built for my programming concepts course.",
      sections: [
        { p: ["A compiler for Rust, built for CMPS445 (programming concepts) at BAU."] }
      ]
    },
    {
      id: "shell", title: "Shell from Scratch", year: "2026", type: "Systems",
      role: "", thumb: "assets/img/project-shell.svg", link: "", repo: "https://github.com/znxaz/shellFromScratch",
      stack: ["C"],
      summary: "A command-line shell written in C.",
      sections: [
        { p: ["A shell written from scratch in C."] }
      ]
    },
    {
      id: "contacts", title: "Contacts App", year: "2024", type: "Web app",
      role: "", thumb: "assets/img/project-contacts.svg", link: "", repo: "https://github.com/znxaz/Contacts",
      stack: ["React", "TypeScript", "Firebase Auth", "Firestore"],
      summary: "Add, call, message and keep track of contacts.",
      sections: [
        { p: ["A contact manager with Firebase sign-in and Firestore storage, so changes show up in real time."] }
      ]
    }
  ],

  resume: {
    summary: "Mobile and web developer with startup experience. Shipped a cross-platform React Native app, now on Google Play, with real users and partner businesses. Full-stack background in NestJS, Firebase, SQL and cloud infrastructure, plus practical IT hardware skills.",
    experience: [
      { role: "IT Technician", org: "Tech Dragon LB", dates: "Jul 2026 - Present", bullets: [
        "Laptop and PC repair, refurbishment, OS installs, driver updates and maintenance.",
        "Custom PC builds and diagnostics with HWiNFO, CrystalDiskInfo, CrystalDiskMark and stress tests.",
        "Fault diagnosis, component replacement and chassis swaps.",
        "Built a sourcing network of parts suppliers and motherboard repair technicians across Lebanon."
      ] },
      { role: "Founder", org: "Reinit", dates: "Feb 2026 - Present", bullets: [
        "Founded a laptop refurbishment business to cut e-waste and make affordable hardware easier to get in Lebanon.",
        "Source, diagnose and refurbish laptops end to end, from component repair to OS setup and delivery.",
        "Wrote the brand pitch, website content and outreach plan; researched e-waste and repair economics."
      ] },
      { role: "Founder & Mobile Developer", org: "Up for Grabs", dates: "2024 - Present", bullets: [
        "Built a cross-platform iOS/Android app from scratch: 20+ Cloud Functions, real-time database, role-based auth, payments, fraud detection and a Next.js admin dashboard.",
        "Shipped to the App Store and Google Play; now live on Google Play with real users and partner businesses.",
        "Built the full reservation flow: concurrent bookings, automatic expiry, coupons, pickup verification, cancellations and a real-time restaurant dashboard.",
        "26 screens and 33 reusable components, including clustered maps, deep links, universal links and custom animations.",
        "Found and patched security vulnerabilities, including a checkout price manipulation exploit.",
        "Wrote 171 automated tests; shipped in 4 languages to 5 partner restaurants and 50+ beta testers.",
        "Used Claude Code for repetitive, high-volume tasks, with manual review and auditing of all generated code."
      ] },
      { role: "Front-End Developer", org: "Freelance", dates: "", bullets: [
        "Custom blocks, shortcodes and landing page templates in HTML, CSS and JavaScript.",
        "Forms and UI features beyond stock theme components.",
        "Page speed, tracking tags and SEO fixes for marketing teams."
      ] },
      { role: "Backend Developer", org: "Freelance, Metabase project", dates: "", bullets: [
        "Metabase dashboard on PostgreSQL (Odoo backend), replacing manual Excel workflows.",
        "Complex SQL to derive KPIs from large administrative records.",
        "Date filters, user segmentation and documented query logic."
      ] },
      { role: "Backend Developer Intern", org: "", dates: "", bullets: [
        "Backend services in NestJS and MySQL, deployed with Docker on AWS EC2/S3.",
        "SSL, environment config and database tooling.",
        "Auth flows with NextAuth in a Next.js frontend."
      ] }
    ],
    education: [
      { role: "B.S. Computer Science", org: "Beirut Arab University", dates: "Jan 2024 - Aug 2026", bullets: [] },
      { role: "Exchange Semester (Erasmus+ ICM)", org: "Sapienza Università di Roma", dates: "Feb 2025 - Jun 2025", bullets: [] }
    ],
    tools: ["React Native", "Expo", "TypeScript", "Next.js", "React", "Angular", "NestJS", "Node.js", ".NET", "Firebase", "PostgreSQL", "MySQL", "MSSQL", "Docker", "AWS", "Git"]
  },

  reinit: {
    url: "https://reinit.it.com",
    intro: "Reinit is my laptop repair and resale business. I started it in February 2026 to reduce e-waste and make affordable hardware easier to find in Lebanon.",
    motto: "Straight answers about your machine, before any work starts.",
    services: [
      "Repairs: screens, batteries, keyboards, charging ports, hinges, overheating",
      "Upgrades: RAM, SSDs, Wi-Fi cards",
      "Software: Windows installs, drivers, backups, malware removal",
      "Data recovery from failing drives",
      "Buying old laptops and desktops, working or dead",
      "Selling new, refurbished and used laptops"
    ],
    pricing: "There's no fixed price list, because part prices in Lebanon move. You describe the problem, get a price range, and then a firm price once the machine has been looked at."
  },

  recycleBin: [
    { name: "zeinazzam.wordpress.com", note: "My old portfolio. This desktop replaced it." },
    { name: "DiceRoll (2023)", note: "One of my first web apps. Rolls everything from a d4 to a d20, plus percentile dice." },
    { name: "DataAnalyzer.cpp (2023)", note: "Sums, averages, medians and shuffles numbers from a file. Retired." }
  ],

  readme: "Hi, I'm Zein.\r\n\r\nThis is my portfolio. It looks like an old computer because I like old computers.\r\n\r\nHow to use it:\r\n  - Double-click an icon (one tap on a phone) to open it.\r\n  - Drag windows by the blue bar. Double-click the bar to maximise.\r\n  - Click start for everything, or press Ctrl+K and type what you want.\r\n  - Right-click the desktop to change the wallpaper.\r\n  - News has what I've been working on lately.\r\n  - In a hurry? Email zein.azzam@outlook.com.\r\n\r\nWhere to start:\r\n  News > what I did recently\r\n  My Projects > Up for Grabs\r\n  My Computer > skills\r\n  Reinit > the repair side\r\n\r\nZein"
};
