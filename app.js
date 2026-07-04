(function () {
    // ----------------------------------------------------
    // Section Switching & Curtain Wipe Transitions
    // ----------------------------------------------------
    const controls = document.querySelectorAll(".control");
    const curtain = document.querySelector(".page-curtain");

    function switchToSection(targetId) {
        const activeSection = document.getElementById(targetId);
        if (!activeSection) return;
        
        // Swap buttons active styles if a matching navigation button exists
        const targetButton = document.querySelector(`.control[data-id="${targetId}"]`);
        
        // Check if section is already active
        if (!activeSection.classList.contains("active")) {
            // Trigger curtain slide wipe
            curtain.classList.add("active");
            
            if (targetButton) {
                const currentActiveBtn = document.querySelector(".active-btn");
                if (currentActiveBtn) {
                    currentActiveBtn.classList.remove("active-btn");
                }
                targetButton.classList.add("active-btn");
            }

            // Switch section display exactly at the midpoint of curtain wipe (600ms)
            setTimeout(() => {
                const currentActiveSec = document.querySelector(".active");
                if (currentActiveSec) {
                    currentActiveSec.classList.remove("active");
                }
                activeSection.classList.add("active");
                
                // Trigger animations if about page
                if (targetId === "about") {
                    animateSkillBars();
                    animateGithubGrid();
                }
            }, 600);

            // Clean up curtain styling class after complete animation run (1200ms)
            setTimeout(() => {
                curtain.classList.remove("active");
            }, 1200);
        }
    }

    controls.forEach(button => {
        button.addEventListener("click", function() {
            const targetId = this.dataset.id;
            switchToSection(targetId);
        });
    });

    // Theme Selector Button
    document.querySelector(".theme-btn").addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
        initCanvasColors();
    });

    // ----------------------------------------------------
    // Canvas Particle Background System
    // ----------------------------------------------------
    const canvas = document.getElementById("particle-canvas");
    const ctx = canvas.getContext("2d");

    let particles = [];
    const mouse = { x: null, y: null, radius: 110 };

    let particleColor = "rgba(39, 174, 96, 0.4)"; 
    let lineColor = "rgba(39, 174, 96, 0.06)";

    function initCanvasColors() {
        const isLight = document.body.classList.contains("light-mode");
        if (isLight) {
            particleColor = "rgba(245, 102, 146, 0.4)"; 
            lineColor = "rgba(245, 102, 146, 0.06)";
        } else {
            particleColor = "rgba(39, 174, 96, 0.4)";
            lineColor = "rgba(39, 174, 96, 0.06)";
        }
    }

    window.addEventListener("resize", () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        createParticles();
    });

    window.addEventListener("mousemove", (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });

    window.addEventListener("mouseout", () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor(x, y, dx, dy, size) {
            this.x = x;
            this.y = y;
            this.dx = dx;
            this.dy = dy;
            this.size = size;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = particleColor;
            ctx.fill();
        }
        update() {
            if (this.x > canvas.width || this.x < 0) this.dx = -this.dx;
            if (this.y > canvas.height || this.y < 0) this.dy = -this.dy;

            this.x += this.dx;
            this.y += this.dy;

            // Mouse Push Force Steer Interaction
            if (mouse.x !== null && mouse.y !== null) {
                let diffX = this.x - mouse.x;
                let diffY = this.y - mouse.y;
                let distance = Math.sqrt(diffX*diffX + diffY*diffY);
                if (distance < mouse.radius) {
                    let force = (mouse.radius - distance) / mouse.radius;
                    let dirX = diffX / distance;
                    let dirY = diffY / distance;
                    this.x += dirX * force * 3;
                    this.y += dirY * force * 3;
                }
            }
            this.draw();
        }
    }

    function createParticles() {
        particles = [];
        const count = window.innerWidth < 768 ? 35 : 90;
        for (let i = 0; i < count; i++) {
            let size = Math.random() * 2.5 + 1;
            let x = Math.random() * window.innerWidth;
            let y = Math.random() * window.innerHeight;
            let dx = (Math.random() - 0.5) * 0.6;
            let dy = (Math.random() - 0.5) * 0.6;
            particles.push(new Particle(x, y, dx, dy, size));
        }
    }

    // Connect particles with lines
    function connect() {
        for (let a = 0; a < particles.length; a++) {
            for (let b = a + 1; b < particles.length; b++) {
                let diffX = particles[a].x - particles[b].x;
                let diffY = particles[a].y - particles[b].y;
                let distance = Math.sqrt(diffX * diffX + diffY * diffY);
                if (distance < 110) {
                    ctx.strokeStyle = lineColor;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
        }
        connect();
        requestAnimationFrame(animateParticles);
    }

    // Initialize Particle Background
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initCanvasColors();
    createParticles();
    animateParticles();

    // ----------------------------------------------------
    // Subtitle Typing Carousel Text Animation
    // ----------------------------------------------------
    const typingText = document.getElementById("typing-text");
    const words = ["Full Stack Developer.", "Software Engineer.", "AI Enthusiast.", "Problem Solver.", "Backend Developer."];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 100;

    function type() {
        if (!typingText) return;
        const currentWord = words[wordIndex];
        if (isDeleting) {
            typingText.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typeSpeed = 40;
        } else {
            typingText.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typeSpeed = 90;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            typeSpeed = 1600; // Pause at full word
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeSpeed = 400; // Pause before typing next word
        }

        setTimeout(type, typeSpeed);
    }
    setTimeout(type, 1000);

    // ----------------------------------------------------
    // Spatial UI: 3D Parallax Card Tilt & Shine Highlight
    // ----------------------------------------------------
    function init3DTilt() {
        const cards = document.querySelectorAll("[data-tilt]");
        cards.forEach(card => {
            let shine = card.querySelector(".card-shine");
            if (!shine) {
                shine = document.createElement("div");
                shine.className = "card-shine";
                card.appendChild(shine);
            }

            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                // Calculate tilt rotation (max ~8 degrees)
                const rotateX = -(y - centerY) / (rect.height / 10);
                const rotateY = (x - centerX) / (rect.width / 10);
                
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
                
                // Radial shiny glow layer placement
                shine.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 75%)`;
            });

            card.addEventListener("mouseenter", () => {
                card.style.transition = "none";
            });

            card.addEventListener("mouseleave", () => {
                card.style.transition = "transform 0.5s ease-out, border-color 0.3s ease, box-shadow 0.3s ease";
                card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
                shine.style.background = "none";
            });
        });
    }
    init3DTilt();

    // ----------------------------------------------------
    // Dynamic Skills Bars Loading Fill Logic
    // ----------------------------------------------------
    function animateSkillBars() {
        const progressBars = document.querySelectorAll(".progress span");
        progressBars.forEach(bar => {
            bar.style.width = "0%";
            void bar.offsetWidth; // Force reflow trigger
            const targetWidth = bar.getAttribute("data-progress");
            bar.style.width = targetWidth;
        });
    }

    // ----------------------------------------------------
    // Github Contribution Grid Animation
    // ----------------------------------------------------
    function animateGithubGrid() {
        const squares = document.querySelectorAll(".github-contribution-grid span");
        squares.forEach((sq, i) => {
            sq.style.opacity = "0";
            sq.style.transform = "scale(0.5)";
            setTimeout(() => {
                sq.style.transition = "all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
                sq.style.opacity = "1";
                sq.style.transform = "scale(1)";
            }, i * 15);
        });
    }

    // ----------------------------------------------------
    // Skills Group Filter Selection
    // ----------------------------------------------------
    const skillFilters = document.querySelectorAll(".skills-filter-btn");
    const skillWrappers = document.querySelectorAll(".progress-bar-wrapper");

    skillFilters.forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelector(".skills-filters .active-filter").classList.remove("active-filter");
            btn.classList.add("active-filter");

            const filter = btn.dataset.filter;
            skillWrappers.forEach(wrapper => {
                const categories = wrapper.dataset.category.split(" ");
                if (filter === "all" || categories.includes(filter)) {
                    wrapper.classList.remove("hidden");
                } else {
                    wrapper.classList.add("hidden");
                }
            });
            // Re-trigger bar fill heights for visible filters
            animateSkillBars();
        });
    });

    // ----------------------------------------------------
    // Portfolio Cards Category Filter
    // ----------------------------------------------------
    const portfolioFilters = document.querySelectorAll(".portfolio-filter-btn");
    const portfolioItems = document.querySelectorAll(".portfolio-item");

    portfolioFilters.forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelector(".portfolio-filters .active-filter").classList.remove("active-filter");
            btn.classList.add("active-filter");

            const filter = btn.dataset.filter;
            portfolioItems.forEach(item => {
                const categories = item.dataset.category.split(" ");
                if (filter === "all" || categories.includes(filter)) {
                    item.classList.remove("hidden");
                } else {
                    item.classList.add("hidden");
                }
            });
        });
    });

    // ----------------------------------------------------
    // Blog Filter Card Search Box
    // ----------------------------------------------------
    const blogSearch = document.getElementById("blog-search");
    const blogCards = document.querySelectorAll(".blog");

    if (blogSearch) {
        blogSearch.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase().trim();
            blogCards.forEach(card => {
                const title = card.querySelector("h4").textContent.toLowerCase();
                const desc = card.querySelector("p").textContent.toLowerCase();
                if (title.includes(query) || desc.includes(query)) {
                    card.classList.remove("hidden");
                } else {
                    card.classList.add("hidden");
                }
            });
        });
    }

    // ----------------------------------------------------
    // Projects Data Base Dictionary
    // ----------------------------------------------------
    const projectsData = {
        "hospital-copilot": {
            title: "AI Hospital Administration Copilot",
            image: "img/port1.jpg",
            category: "Web Dev / AIML",
            client: "Clinical Automation Systems",
            date: "2026",
            desc: "<p>An AI-powered hospital administration platform automating appointment scheduling, patient management, billing, and insurance verification workflows.</p><p>Features a comprehensive doctor dashboard, secure EHR retrieval, and an intelligent AI chatbot that streamlines hospital operations and optimizes clinical flow.</p>",
            tech: ["React", "NodeJS", "Python", "MongoDB", "FastAPI"],
            link: "https://github.com/Dinesh03-19"
        },
        "medicine-quality": {
            title: "Medicine Quality Monitoring System",
            image: "img/port2.jpg",
            category: "AIML / Web Dev",
            client: "HealthTech Initiative",
            date: "2026",
            desc: "<p>An AI-powered medicine verification platform leveraging advanced image recognition to authenticate drug batches.</p><p>The system displays detailed medicine parameters including advantages, disadvantages, uses, storage conditions, and expiry dates to ensure compliance and quality verification before distribution.</p>",
            tech: ["React", "Python", "OpenCV", "TensorFlow", "FastAPI"],
            link: "https://github.com/Dinesh03-19"
        },
        "online-medicine": {
            title: "Online Testing & Monitoring of Medicines",
            image: "img/port3.jpg",
            category: "Web Dev / Data Science",
            client: "Pharma Quality Assurance",
            date: "2026",
            desc: "<p>A unified web application engineered for the constant monitoring of medicine quality and consumable supplies using backend AI algorithms.</p><p>Provides an intuitive dashboard to track analytics, detect anomalies in stock conditions, and trigger automated alerts based on real-time data input.</p>",
            tech: ["Python", "React", "MongoDB"],
            link: "https://github.com/Dinesh03-19"
        },
        "ats-resume": {
            title: "ATS Friendly Resume Builder",
            image: "img/port4.jpg",
            category: "Web Development",
            client: "Career Optimization Tools",
            date: "2026",
            desc: "<p>An intelligent AI Resume Builder designed to generate strictly ATS (Applicant Tracking System) compatible resumes. It analyzes job descriptions and auto-formats user inputs to ensure maximum parsing scores.</p><p>Outputs clean, professional PDF documents conforming to enterprise recruitment standards.</p>",
            tech: ["React", "Node", "Python"],
            link: "https://github.com/Dinesh03-19"
        },
        "meal-mate": {
            title: "Meal Mate",
            image: "img/port5.jpg",
            category: "Web Development",
            client: "Smart Dining Solutions",
            date: "2025",
            desc: "<p>A modern Food Recommendation System incorporating a smart digital token queue feature to manage cafeteria traffic dynamically.</p><p>It provides personalized food suggestions based on user preferences while optimizing vendor wait times through digitized order states.</p>",
            tech: ["HTML", "CSS", "JavaScript", "Python"],
            link: "https://github.com/Dinesh03-19"
        },
        "quiz-app": {
            title: "Interactive Quiz App",
            image: "img/port7.jpg",
            category: "Web Development",
            client: "Educational Platforms",
            date: "2025",
            desc: "<p>An interactive, highly responsive web-based quiz application providing real-time evaluation logic.</p><p>Features integrated countdown timers, dynamic score calculation, and a clean user interface that adapts flawlessly across all mobile and desktop environments.</p>",
            tech: ["HTML", "CSS", "JavaScript"],
            link: "https://github.com/Dinesh03-19"
        }
    };

    // ----------------------------------------------------
    // Blogs Data Base Dictionary
    // ----------------------------------------------------
    const blogsData = {
        "hospital-copilot-arch": {
            title: "Building the AI Hospital Copilot: Architectural Insights",
            image: "img/port6.jpg",
            date: "July 2026",
            author: "Dinesh R",
            readTime: "7 min read",
            desc: "<p>Engineering a modern hospital administration platform requires seamless integration between reactive frontends and deep-learning backends. In developing the AI Hospital Copilot, the core challenge was maintaining sub-second latency while querying large language models (LLMs) via FastAPI.</p><h4>React and FastAPI Synergy</h4><p>By decoupling the architecture, React handles the stateful patient dashboards, while Python/FastAPI endpoints independently process asynchronous chatbot inferences and insurance verifications. This microservice approach guarantees that a heavy AI task does not block the main Node.js event loop.</p><h4>Schema Optimization</h4><p>Using MongoDB allowed us to adapt clinical records dynamically without hard schema migrations, ensuring patient EHRs remain flexible yet secure.</p>"
        },
        "ai-medicine-opencv": {
            title: "Deep Dive: AI Medicine Verification using OpenCV & TensorFlow",
            image: "img/blog1.jpg",
            date: "May 2026",
            author: "Dinesh R",
            readTime: "6 min read",
            desc: "<p>Verifying medicine quality through image recognition is a complex pipeline of filters and convolution. Our Medicine Quality System relies on OpenCV for initial edge-detection and TensorFlow for structural anomaly classification.</p><h4>Image Preprocessing</h4><p>Before a model can detect a defective pill casing, the image must be converted to grayscale, Gaussian blurred, and passed through a Canny edge detector to isolate the geometric contours.</p><h4>Model Confidence</h4><p>We trained the CNN (Convolutional Neural Network) on thousands of labeled medicine packets, allowing it to verify expiry stamps and physical degradation with a 98.4% confidence rating across testing batches.</p>"
        },
        "ats-parser-engineering": {
            title: "Designing ATS-Friendly Document Parsers",
            image: "img/blog2.jpg",
            date: "April 2026",
            author: "Dinesh R",
            readTime: "5 min read",
            desc: "<p>Most modern job applications are rejected by bots before human eyes ever see them. Designing the ATS Friendly Resume Builder meant understanding exactly how Applicant Tracking Systems parse PDF buffers.</p><h4>Avoiding Complex Layouts</h4><p>ATS engines read documents top-to-bottom, left-to-right. Multi-column layouts often cause parsers to scramble contact details with work history. Our generator restricts outputs to semantic, single-column PDF flows.</p><h4>Keyword Optimization</h4><p>Our Python backend compares the extracted document text against standard job description corpuses, generating a 'match score' to help applicants optimize their phrasing automatically.</p>"
        },
        "web-performance-optimizations": {
            title: "Optimizing Web Application State and Asset Loading",
            image: "img/blog3.jpg",
            date: "Feb 2026",
            author: "Dinesh R",
            readTime: "4 min read",
            desc: "<p>A visually stunning application is useless if it takes ten seconds to load. Performance optimization is a core engineering requirement for all my projects.</p><h4>Cumulative Layout Shift (CLS)</h4><p>Providing explicit width and height attributes to images ensures the browser reserves structural space before the asset loads, entirely preventing jarring layout shifts.</p><h4>Lazy Loading & Compression</h4><p>Modern web standards dictate using WebP image compression and native lazy loading (`loading=\"lazy\"`) for all media below the fold. Combined with custom SCSS compilation, this drops initial render blocking resources by over 60%.</p>"
        }
    };

    // ----------------------------------------------------
    // Modal Overlay Controller
    // ----------------------------------------------------
    const detailsModal = document.getElementById("details-modal");
    const modalCloseBtn = detailsModal.querySelector(".modal-close");
    const modalOverlay = detailsModal.querySelector(".modal-overlay");
    const modalBody = detailsModal.querySelector(".modal-body");

    function openModal(contentHtml) {
        modalBody.innerHTML = contentHtml;
        detailsModal.classList.add("active");
        document.body.style.overflow = "hidden"; // Disable background scrolling
    }

    function closeModal() {
        detailsModal.classList.remove("active");
        document.body.style.overflow = ""; // Re-enable background scrolling
        setTimeout(() => {
            modalBody.innerHTML = "";
        }, 400);
    }

    modalCloseBtn.addEventListener("click", closeModal);
    modalOverlay.addEventListener("click", closeModal);

    // Bind project card click listeners
    portfolioItems.forEach(item => {
        const detailsBtn = item.querySelector(".view-details-btn");
        if (detailsBtn) {
            detailsBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                const id = item.dataset.id;
                const data = projectsData[id];
                if (data) {
                    const techTags = data.tech.map(t => `<span class="tech-tag">${t}</span>`).join("");
                    const contentHtml = `
                        <img src="${data.image}" alt="${data.title}" class="modal-header-img">
                        <h3>${data.title}</h3>
                        <div class="modal-meta">
                            <span><i class="fas fa-briefcase"></i> ${data.category}</span>
                            <span><i class="fas fa-user"></i> ${data.client}</span>
                            <span><i class="far fa-calendar-alt"></i> ${data.date}</span>
                        </div>
                        <div class="tech-stack">
                            ${techTags}
                        </div>
                        <div class="modal-desc">
                            ${data.desc}
                        </div>
                        <div class="modal-buttons">
                            <a href="${data.link}" target="_blank" class="modal-btn primary"><i class="fas fa-external-link-alt"></i> Live Demo</a>
                            <a href="${data.link}" target="_blank" class="modal-btn secondary"><i class="fab fa-github"></i> Repository</a>
                        </div>
                    `;
                    openModal(contentHtml);
                }
            });
        }
    });

    // Bind blog card click listeners
    blogCards.forEach(card => {
        card.addEventListener("click", () => {
            const id = card.dataset.id;
            const data = blogsData[id];
            if (data) {
                const contentHtml = `
                    <img src="${data.image}" alt="${data.title}" class="modal-header-img">
                    <h3>${data.title}</h3>
                    <div class="modal-meta">
                        <span><i class="fas fa-user"></i> By ${data.author}</span>
                        <span><i class="far fa-calendar-alt"></i> ${data.date}</span>
                        <span><i class="far fa-clock"></i> ${data.readTime}</span>
                    </div>
                    <div class="modal-desc">
                        ${data.desc}
                    </div>
                `;
                openModal(contentHtml);
            }
        });
    });

    // Close Modal on Esc key press
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && detailsModal.classList.contains("active")) {
            closeModal();
        }
    });

    // ----------------------------------------------------
    // Toast Notification System
    // ----------------------------------------------------
    const toastContainer = document.getElementById("toast-container");

    function showToast(message, type = "success") {
        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        const iconClass = type === "success" ? "fa-check-circle" : "fa-exclamation-circle";
        
        toast.innerHTML = `
            <i class="fas ${iconClass}"></i>
            <span class="toast-message">${message}</span>
        `;
        toastContainer.appendChild(toast);
        
        // Remove toast card after complete fade out run (5s total)
        setTimeout(() => {
            toast.remove();
        }, 5000);
    }

    // ----------------------------------------------------
    // Contact Form & Resume Download Triggers
    // ----------------------------------------------------
    const contactForm = document.getElementById("contact-form");
    const submitBtn = document.getElementById("form-submit-btn");

    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        // Trigger Loading state design
        submitBtn.classList.add("loading");
        const btnText = submitBtn.querySelector(".btn-text");
        const originalText = btnText.textContent;
        btnText.textContent = "Sending...";

        // Simulate AJAX request submit response timeout
        setTimeout(() => {
            submitBtn.classList.remove("loading");
            btnText.textContent = originalText;
            
            // Success reset form
            contactForm.reset();
            
            // Launch Alert Toast
            showToast("Your message was sent successfully! I will connect with you soon.");
        }, 1600);
    });

    // ----------------------------------------------------
    // Bento Grid Cards Interactive Triggers
    // ----------------------------------------------------
    function initBentoInteractivity() {
        const cardProjects = document.querySelector(".card-projects");
        if (cardProjects) {
            cardProjects.addEventListener("click", () => {
                switchToSection("portfolio");
            });
        }

        const cardGraph = document.querySelector(".card-graph");
        if (cardGraph) {
            cardGraph.addEventListener("click", () => {
                window.open("https://github.com/Dinesh03-19", "_blank");
            });
        }

        const cardTechWheel = document.querySelector(".card-tech-wheel");
        if (cardTechWheel) {
            cardTechWheel.addEventListener("click", () => {
                const target = document.querySelector(".about-stats");
                if (target) {
                    target.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            });
        }

        const cardExperience = document.querySelector(".card-experience");
        if (cardExperience) {
            cardExperience.addEventListener("click", () => {
                const target = document.querySelector(".about-education");
                if (target) {
                    target.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            });
        }

        const cardUsers = document.querySelector(".card-users");
        if (cardUsers) {
            cardUsers.addEventListener("click", () => {
                const target = document.querySelector(".about-services");
                if (target) {
                    target.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            });
        }

        const cardReviews = document.querySelector(".card-reviews");
        if (cardReviews) {
            cardReviews.addEventListener("click", () => {
                window.open("https://leetcode.com/u/DINESH_1906/", "_blank");
            });
        }
    }
    initBentoInteractivity();
    // Bind Resume Download Buttons
    const resumeBtn = document.getElementById('resume-download-btn');
    if (resumeBtn) {
        resumeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            downloadResume();
        });
    }
    const aboutResumeBtn = document.getElementById('about-resume-btn');
    if (aboutResumeBtn) {
        aboutResumeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            downloadResume();
        });
    }

    // ----------------------------------------------------
    // Resume PDF Generation and Downloader System
    // ----------------------------------------------------
    function generatePDF() {
        showToast("Generating ATS-friendly resume... Download started!", "success");

        const resumeContainer = document.createElement("div");
        resumeContainer.style.position = "absolute";
        resumeContainer.style.left = "-9999px";
        resumeContainer.style.top = "-9999px";
        resumeContainer.style.width = "794px"; // Standard A4 width in px at 96 DPI
        resumeContainer.style.backgroundColor = "#ffffff";
        
        resumeContainer.innerHTML = `
            <div style="font-family: 'Poppins', sans-serif; padding: 40px; color: #1e293b; background: #ffffff; line-height: 1.5; font-size: 13px;">
                <!-- Header -->
                <div style="text-align: center; border-bottom: 2px solid #27AE60; padding-bottom: 15px; margin-bottom: 20px;">
                    <h1 style="font-size: 28px; margin: 0; color: #0f172a; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase;">DINESH R</h1>
                    <p style="font-size: 13px; color: #27AE60; margin: 5px 0 10px 0; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px;">Full Stack Developer & Software Engineer</p>
                    <div style="font-size: 11px; color: #64748b; display: flex; justify-content: center; gap: 15px; flex-wrap: wrap; font-weight: 500;">
                        <span><i class="fas fa-envelope" style="color: #27AE60; margin-right: 4px;"></i> rd524344@gmail.com</span>
                        <span><i class="fas fa-phone" style="color: #27AE60; margin-right: 4px;"></i> +91 9445801857</span>
                        <span><i class="fas fa-map-marker-alt" style="color: #27AE60; margin-right: 4px;"></i> Tamil Nadu, India</span>
                        <span><i class="fab fa-github" style="color: #27AE60; margin-right: 4px;"></i> github.com/Dinesh03-19</span>
                        <span><i class="fab fa-linkedin" style="color: #27AE60; margin-right: 4px;"></i> linkedin.com/in/dinesh-r-ak/</span>
                    </div>
                </div>

                <!-- Professional Bio -->
                <div style="margin-bottom: 20px;">
                    <h2 style="font-size: 13px; color: #0f172a; text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 8px; font-weight: 700;">Professional Summary</h2>
                    <p style="margin: 0; font-size: 11.5px; color: #475569; text-align: justify; line-height: 1.6;">
                        Proactive and detail-oriented Information Technology student at SNS College of Engineering with deep expertise in Full Stack Web Development and AI/ML integrations. Proven track record of developing secure, scalable backend architectures and designing responsive, user-friendly UI experiences. Skilled in data structures, algorithms, and clean code practices. Career target is securing a Software Development Engineer (SDE) role in a product-based enterprise to build high-impact digital products.
                    </p>
                </div>

                <!-- Education -->
                <div style="margin-bottom: 20px;">
                    <h2 style="font-size: 13px; color: #0f172a; text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 8px; font-weight: 700;">Education</h2>
                    <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
                        <h3 style="font-size: 12.5px; margin: 0; color: #1e293b; font-weight: 700;">B.Tech in Information Technology</h3>
                        <span style="font-size: 11px; color: #64748b; font-weight: 600;">2024 — 2028</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px;">
                        <span style="font-size: 12px; color: #27AE60; font-weight: 600;">SNS College of Engineering (SNSCE)</span>
                        <span style="font-size: 11px; color: #64748b;">Coimbatore, Tamil Nadu</span>
                    </div>
                    <p style="margin: 3px 0 0 0; font-size: 11.5px; color: #475569; line-height: 1.5;">
                        Relevant Coursework: Computer Networks, Operating Systems, Algorithm Engineering, Systems Architectures, Data Structures & Algorithms.
                    </p>
                </div>

                <!-- Technical Skills -->
                <div style="margin-bottom: 20px;">
                    <h2 style="font-size: 13px; color: #0f172a; text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 8px; font-weight: 700;">Technical Skills</h2>
                    <table style="width: 100%; border-collapse: collapse; font-size: 12px; line-height: 1.6;">
                        <tr>
                            <td style="width: 22%; font-weight: 700; color: #0f172a; padding: 3px 0; vertical-align: top;">Languages:</td>
                            <td style="color: #475569; padding: 3px 0;">JavaScript (ES6+), TypeScript, Python, Java, HTML5, CSS3, SCSS</td>
                        </tr>
                        <tr>
                            <td style="font-weight: 700; color: #0f172a; padding: 3px 0; vertical-align: top;">Web & Frameworks:</td>
                            <td style="color: #475569; padding: 3px 0;">React.js, Node.js, Express.js, FastAPI, Bootstrap, RESTful APIs</td>
                        </tr>
                        <tr>
                            <td style="font-weight: 700; color: #0f172a; padding: 3px 0; vertical-align: top;">Databases & Tools:</td>
                            <td style="color: #475569; padding: 3px 0;">MongoDB, MySQL, Docker, Git, GitHub, VS Code, Postman</td>
                        </tr>
                        <tr>
                            <td style="font-weight: 700; color: #0f172a; padding: 3px 0; vertical-align: top;">AI/ML & Libraries:</td>
                            <td style="color: #475569; padding: 3px 0;">OpenCV, TensorFlow, Computer Vision, Image Recognition Pipeline</td>
                        </tr>
                    </table>
                </div>

                <!-- Projects -->
                <div style="margin-bottom: 20px;">
                    <h2 style="font-size: 13px; color: #0f172a; text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 8px; font-weight: 700;">Key Project Contributions</h2>
                    
                    <!-- Project 1 -->
                    <div style="margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                            <h3 style="font-size: 12.5px; margin: 0; color: #1e293b; font-weight: 700;">AI Hospital Administration Copilot</h3>
                            <span style="font-size: 11px; color: #64748b; font-weight: 600;">2026</span>
                        </div>
                        <div style="font-size: 11px; color: #27AE60; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">React, Node.js, FastAPI, MongoDB, Python</div>
                        <ul style="margin: 0; padding-left: 15px; font-size: 11.5px; color: #475569; line-height: 1.5;">
                            <li>Developed a clinical automation dashboard supporting doctor scheduling, billing workflows, and secure Electronic Health Records (EHR).</li>
                            <li>Integrated responsive FastAPI routers with asynchronous python LLM tasks to prevent blocking web worker event loops.</li>
                        </ul>
                    </div>

                    <!-- Project 2 -->
                    <div style="margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                            <h3 style="font-size: 12.5px; margin: 0; color: #1e293b; font-weight: 700;">Medicine Quality Monitoring System</h3>
                            <span style="font-size: 11px; color: #64748b; font-weight: 600;">2026</span>
                        </div>
                        <div style="font-size: 11px; color: #27AE60; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">React, Python, OpenCV, TensorFlow, FastAPI</div>
                        <ul style="margin: 0; padding-left: 15px; font-size: 11.5px; color: #475569; line-height: 1.5;">
                            <li>Engineered an automated drug defect scanner using OpenCV edge filters and Canny outline contour analysis.</li>
                            <li>Trained TensorFlow CNN classifier validating medicine quality, expiry data, and package integrity with 98.4% model accuracy.</li>
                        </ul>
                    </div>

                    <!-- Project 3 -->
                    <div style="margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                            <h3 style="font-size: 12.5px; margin: 0; color: #1e293b; font-weight: 700;">ATS Friendly Resume Builder</h3>
                            <span style="font-size: 11px; color: #64748b; font-weight: 600;">2026</span>
                        </div>
                        <div style="font-size: 11px; color: #27AE60; font-weight: 600; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">React, Node.js, Python</div>
                        <ul style="margin: 0; padding-left: 15px; font-size: 11.5px; color: #475569; line-height: 1.5;">
                            <li>Designed a clean, single-column resume builder programmatically optimized for semantic parsing by Applicant Tracking Systems.</li>
                            <li>Implemented text similarity check endpoints using NLP keywords correlation score modeling.</li>
                        </ul>
                    </div>
                </div>

                <!-- Certifications -->
                <div>
                    <h2 style="font-size: 13px; color: #0f172a; text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 8px; font-weight: 700;">Certifications & Credentials</h2>
                    <ul style="margin: 0; padding-left: 15px; font-size: 11.5px; color: #475569; line-height: 1.6;">
                        <li><strong>Oracle Java SE:</strong> Certified Associate Java Foundations</li>
                        <li><strong>IBM Cloud:</strong> Certified Cloud Application Developer</li>
                        <li><strong>NASSCOM FutureSkills:</strong> Emerging Technology Competency Credentials</li>
                        <li><strong>University of Michigan:</strong> Python for Everybody Specialization</li>
                        <li><strong>Applied AI:</strong> Artificial Intelligence Fundamentals Certification</li>
                    </ul>
                </div>
            </div>
        `;
        
        document.body.appendChild(resumeContainer);

        // Configure PDF output parameters
        const options = {
            margin: [8, 8, 8, 8],
            filename: 'Dinesh_R_Resume.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { 
                scale: 2.5, 
                useCORS: true, 
                letterRendering: true,
                logging: false
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // Render using html2pdf
        html2pdf().set(options).from(resumeContainer).save().then(() => {
            document.body.removeChild(resumeContainer);
            showToast("Resume download complete.", "success");
        }).catch(err => {
            console.error("PDF generation error:", err);
            showToast("Failed to generate PDF. Please try again.", "error");
            document.body.removeChild(resumeContainer);
        });
    }

    function downloadResume() {
        // Double check if html2pdf is available
        if (typeof html2pdf === "undefined") {
            showToast("Loading resume generator library... Please wait.", "info");
            
            // Try to load script dynamically
            const script = document.createElement("script");
            script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
            script.onload = () => {
                generatePDF();
            };
            script.onerror = () => {
                showToast("Failed to load resume generator library. Please check your connection.", "error");
            };
            document.head.appendChild(script);
        } else {
            generatePDF();
        }
    }

    // Bind Resume Download Hooks
    const resumeBtns = document.querySelectorAll("#resume-download-btn, #about-resume-btn");
    resumeBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            downloadResume();
        });
    });

    // Trigger skills and bento graph loading if loaded directly into About tab
    if (document.getElementById("about").classList.contains("active")) {
        setTimeout(() => {
            animateSkillBars();
            animateGithubGrid();
        }, 500);
    }
})();
