window.PORTFOLIO_PROJECTS = [
  {
    id: "typing-speed-test",
    number: "01",
    title: "Typing Speed Test — WPM & Accuracy",
    discipline: "Web Application",
    category: "ui-ux",
    role: "Product Designer & Developer",
    year: "2026",
    badge: "Interactive Tool",
    headline: "A focused typing practice experience with meaningful performance insights.",
    summary: "A private browser-based typing test with timed and word-count challenges, live WPM and accuracy readings, detailed result graphs, error analysis, and personal progress history.",
    image: "assets/images/project-7-typing-test.svg",
    imageMobile: "assets/images/project-7-typing-test-mobile.svg",
    imageDark: "assets/images/project-7-typing-test-dark.svg",
    imageMobileDark: "assets/images/project-7-typing-test-mobile-dark.svg",
    imageAlt: "Typing test dashboard showing an 84 WPM result, 98 percent accuracy, a typing passage, progress chart, and keyboard",
    searchDescription: "Test your typing speed, accuracy, and WPM.",
    searchKeywords: [
      "typing",
      "typing test",
      "typing speed test",
      "monkeytype alternative",
      "test my typing speed",
      "wpm test",
      "words per minute",
      "typing practice",
      "typing accuracy test"
    ],
    caseStudy: {
      challenge: "Typing practice tools often bury the numbers that matter — speed, accuracy and error patterns — behind accounts, ads and clutter.",
      targetAudience: "Students, job seekers and anyone practising English typing who wants a private, focused test.",
      approach: "Kept everything in the browser: timed and word-count modes, live WPM and accuracy, result graphs, error analysis and a local history — no account, no upload.",
      interfaceDecisions: [
        "Live WPM and accuracy readings update as you type.",
        "Result graphs and error analysis make progress visible after every test.",
        "Test history stays in the browser, so results are private by default."
      ],
      deliverables: [
        "Timed and word-count typing test",
        "Live WPM, accuracy and error analysis",
        "Result graphs and local test history"
      ],
      tools: ["JavaScript", "Canvas Charts", "Local Storage"]
    },
    projectUrl: "/apps/typing/"
  },
  {
    id: "neb-gpa-calculator",
    number: "02",
    title: "NEB GPA Calculator — SEE & +2 Marks",
    discipline: "Web Application",
    category: "ui-ux",
    role: "Product Designer & Developer",
    year: "2026",
    badge: "Interactive Tool",
    headline: "Nepal-focused GPA calculator for SEE & NEB +2 with indicative grade-point estimates.",
    summary: "Estimate NEB GPA for SEE and +2 from subject marks or letter grades, with theory and practical splits, bilingual entry, and credit-hour weighting. Indicative only, not an official result.",
    image: "assets/images/project-2-neb-gpa.svg",
    imageMobile: "assets/images/project-2-neb-gpa-mobile.svg",
    imageDark: "assets/images/project-2-neb-gpa-dark.svg",
    imageMobileDark: "assets/images/project-2-neb-gpa-mobile-dark.svg",
    imageAlt: "NEB GPA calculator preview showing subject marks, letter grades, and an indicative GPA",
    searchDescription: "Estimate Nepal NEB GPA for SEE and NEB +2 using subject marks or letter grades.",
    searchKeywords: [
      "NEB GPA",
      "Nepal GPA calculator",
      "SEE GPA",
      "NEB +2 GPA",
      "class 10 GPA",
      "class 12 GPA",
      "letter grading NEP",
      "NEB grade calculator",
    ],
    caseStudy: {
      challenge: "Nepal's NEB grading — SEE and +2, theory and practical splits, credit-hour weighting — is hard to estimate by hand, and most calculators online are not built for it.",
      targetAudience: "SEE and +2 students in Nepal estimating their GPA from subject marks or letter grades.",
      approach: "Built a bilingual calculator around the NEB subject catalogue, with theory and practical splits and credit-hour weighting. Results are clearly labelled as indicative estimates, not official results.",
      interfaceDecisions: [
        "Subject marks or letter-grade entry, with theory and practical splits.",
        "Bilingual entry for Nepali students.",
        "Credit-hour weighting for +2, with sources and known limitations documented."
      ],
      deliverables: [
        "SEE and +2 GPA estimator",
        "Bilingual subject entry with theory and practical splits",
        "Documented source list and limitations (AUDIT.md)"
      ],
      tools: ["JavaScript", "NEB Grade Catalogue", "Bilingual UI"]
    },
    projectUrl: "/apps/gpa-calculator/"
  },
  {
    id: "speed-pulse-test",
    number: "03",
    title: "SpeedPulse — Internet Speed Test",
    discipline: "Web Application",
    category: "ui-ux",
    role: "Product Designer & Developer",
    year: "2026",
    badge: "Interactive Tool",
    headline: "An honest connection measurement with a live gauge, graph, and shareable result card.",
    summary: "A private browser-based internet speed test measuring download, upload, ping, and jitter against a nearby Cloudflare edge, with a live gauge, local history, and a shareable result image.",
    image: "assets/images/project-8-speed-test.svg",
    imageMobile: "assets/images/project-8-speed-test-mobile.svg",
    imageDark: "assets/images/project-8-speed-test-dark.svg",
    imageMobileDark: "assets/images/project-8-speed-test-mobile-dark.svg",
    imageAlt: "Speed test dashboard showing a 248 Mbps download result, upload, ping, jitter, and a live speed graph",
    searchDescription: "Check your internet speed — download, upload, ping, and jitter.",
    searchKeywords: [
      "speed test",
      "internet speed test",
      "speedpulse",
      "test my internet speed",
      "download speed",
      "upload speed",
      "bandwidth test",
      "ping test",
      "jitter test",
      "connection test"
    ],
    caseStudy: {
      challenge: "Speed tests often report a single number with no context — no ping, jitter or history, and no way to share the result.",
      targetAudience: "Anyone checking whether their connection is actually performing, before a call, a class or a deadline.",
      approach: "Measured download, upload, ping and jitter against a nearby Cloudflare edge, with a live gauge and graph, local history and a shareable result image — all in the browser.",
      interfaceDecisions: [
        "Live gauge and graph show speed as it is measured, not just at the end.",
        "Ping and jitter reported alongside download and upload.",
        "Results can be shared as an image, with history kept locally."
      ],
      deliverables: [
        "Download, upload, ping and jitter measurement",
        "Live gauge, graph and local history",
        "Shareable result image"
      ],
      tools: ["JavaScript", "Web Worker", "Cloudflare Edge", "Canvas Gauges"]
    },
    projectUrl: "/apps/speed-test/"
  },
];


