
"use strict";

/* MEDISENSE INTERACTIVE PROTOTYPE */

const modalRoot = document.getElementById("modal-root");

const STORAGE_KEYS = {
    records: "medisense_records_v2",
    appointments: "medisense_appointments_v2"
};

function readData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch {
        alert("Browser storage is unavailable. Please check your browser settings.");
        return false;
    }
}

/* MODAL CREATION */

function createModal(title, content) {
    modalRoot.innerHTML = "";

    const modal = document.createElement("div");
    modal.className = "demo-modal";

    const panel = document.createElement("div");
    panel.className = "demo-panel";

    const closeButton = document.createElement("button");
    closeButton.className = "close-modal";
    closeButton.type = "button";
    closeButton.textContent = "×";
    closeButton.setAttribute("aria-label", "Close");

    const heading = document.createElement("h2");
    heading.textContent = title;

    const contentArea = document.createElement("div");
    contentArea.className = "demo-content";
    contentArea.innerHTML = content;

    closeButton.addEventListener("click", closeModal);

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    panel.append(closeButton, heading, contentArea);
    modal.appendChild(panel);
    modalRoot.appendChild(modal);

    return modal;
}

function closeModal() {
    modalRoot.innerHTML = "";
}

/* AI HEALTH ASSISTANT */

function openAssistant() {
    const modal = createModal(
        "MEDISENSE AI Health Assistant",
        `
        <div class="demo-note">
            Welcome! Ask a general health education question.
            This demonstration does not provide diagnosis or prescriptions.
        </div>

        <div class="chat-history" id="chat-history">
            <div class="chat-bubble bot">
                Hello! Welcome to MEDISENSE.
                I can help explain general health information.
                What would you like to learn about?
            </div>
        </div>

        <form id="chat-form" class="demo-form">
            <input
                id="chat-input"
                type="text"
                placeholder="Ask a general health question..."
                required
                maxlength="500"
            >
            <button class="demo-btn" type="submit">Send message</button>
        </form>
        `
    );

    const form = modal.querySelector("#chat-form");
    const input = modal.querySelector("#chat-input");
    const history = modal.querySelector("#chat-history");

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const questionText = input.value.trim();

        if (!questionText) return;

        const question = document.createElement("div");
        question.className = "chat-bubble user";
        question.textContent = "You: " + questionText;

        const answer = document.createElement("div");
        answer.className = "chat-bubble bot";
        answer.textContent = getEducationalResponse(questionText);

        history.append(question, answer);

        input.value = "";
        history.scrollTop = history.scrollHeight;
    });

    input.focus();
}

function getEducationalResponse(question) {
    const text = question.toLowerCase();

    if (text.includes("water") || text.includes("hydration")) {
        return "Water supports normal body functions, including temperature regulation and digestion. Individual hydration needs vary. Ask a healthcare professional if you have concerns about your fluid intake.";
    }

    if (text.includes("sleep")) {
        return "Sleep supports learning, memory, mood and general wellbeing. A consistent sleep schedule and a comfortable sleep environment can help support healthy sleep habits.";
    }

    if (text.includes("exercise") || text.includes("physical activity")) {
        return "Regular physical activity supports cardiovascular health, strength and general wellbeing. Choose activities that are suitable and comfortable for your abilities.";
    }

    if (text.includes("nutrition") || text.includes("food") || text.includes("diet")) {
        return "Balanced nutrition includes a variety of foods that provide energy and essential nutrients. Individual dietary needs can differ, so a qualified healthcare professional or dietitian can offer personalized guidance.";
    }

    if (text.includes("stress") || text.includes("mental health")) {
        return "Stress can affect concentration, sleep and wellbeing. Supportive routines, relaxation activities and talking with a trusted person may help. A qualified professional can provide further support.";
    }

    if (text.includes("blood pressure")) {
        return "Blood pressure describes the force of blood against artery walls. Readings can vary, and a healthcare professional can explain what an individual reading means.";
    }

    return "Thank you for your question. I can provide general educational information, but I cannot assess symptoms, diagnose conditions or recommend treatment. For personal health concerns, please speak with a qualified healthcare professional.";
}

/* MEDICAL RECORDS */

function openRecords() {
    const records = readData(STORAGE_KEYS.records);

    const modal = createModal(
        "Medical Records",
        `
        <div class="demo-note">
            Demonstration only: use fictional sample information.
            Do not enter real patient details or sensitive medical information.
        </div>

        <form id="record-form" class="demo-form">
            <input id="record-title" placeholder="Record title (e.g. Sample Checkup)" required maxlength="80">
            <input id="record-date" type="date" required>
            <select id="record-type" required>
                <option value="">Select record type</option>
                <option>General Checkup</option>
                <option>Lab Report</option>
                <option>Prescription Note</option>
                <option>Vaccination</option>
                <option>Other</option>
            </select>
            <textarea id="record-notes" placeholder="Short fictional notes (optional)" maxlength="300"></textarea>
            <button type="submit" class="demo-btn">+ Add Record</button>
        </form>

        <h3 class="list-heading">Saved Records</h3>
        <div id="records-list"></div>
        `
    );

    const form = modal.querySelector("#record-form");
    const list = modal.querySelector("#records-list");

    renderRecords(list);

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const currentRecords = readData(STORAGE_KEYS.records);

        const newRecord = {
            id: Date.now(),
            title: modal.querySelector("#record-title").value.trim(),
            date: modal.querySelector("#record-date").value,
            type: modal.querySelector("#record-type").value,
            notes: modal.querySelector("#record-notes").value.trim()
        };

        if (!newRecord.title || !newRecord.date || !newRecord.type) {
            alert("Please complete the required fields.");
            return;
        }

        currentRecords.unshift(newRecord);

        if (saveData(STORAGE_KEYS.records, currentRecords)) {
            form.reset();
            renderRecords(list);
        }
    });

    list.addEventListener("click", function (event) {
        const button = event.target.closest("[data-delete-record]");
        if (!button) return;

        const id = Number(button.dataset.deleteRecord);

        const updated = readData(STORAGE_KEYS.records)
            .filter(record => record.id !== id);

        if (saveData(STORAGE_KEYS.records, updated)) {
            renderRecords(list);
        }
    });
}

function renderRecords(container) {
    const records = readData(STORAGE_KEYS.records);

    if (records.length === 0) {
        container.innerHTML = "<p>No records added yet. Add a sample record above.</p>";
        return;
    }

    container.innerHTML = records.map(record => `
        <div class="demo-item">
            <div>
                <strong>${escapeHTML(record.title)}</strong>
                <p>${escapeHTML(record.type)} · ${escapeHTML(record.date)}</p>
                <p>${escapeHTML(record.notes || "No additional notes.")}</p>
            </div>
            <button class="delete-btn" data-delete-record="${record.id}" type="button">
                Delete
            </button>
        </div>
    `).join("");
}

/* APPOINTMENTS */

function openAppointments() {
    const modal = createModal(
        "Appointments",
        `
        <div class="demo-note">
            Demo appointment manager. No real doctor, clinic or hospital booking takes place.
        </div>

        <form id="appointment-form" class="demo-form">
            <input id="appointment-doctor" placeholder="Doctor / provider name (sample)" required maxlength="80">
            <input id="appointment-date" type="date" required>
            <input id="appointment-time" type="time" required>
            <input id="appointment-purpose" placeholder="Appointment purpose (sample)" required maxlength="120">
            <button class="demo-btn" type="submit">+ Add Appointment</button>
        </form>

        <h3 class="list-heading">My Appointments</h3>
        <div id="appointments-list"></div>
        `
    );

    const form = modal.querySelector("#appointment-form");
    const list = modal.querySelector("#appointments-list");
    const dateInput = modal.querySelector("#appointment-date");

    const today = new Date();
    const localToday = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    dateInput.min = localToday;

    renderAppointments(list);

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const appointments = readData(STORAGE_KEYS.appointments);

        const newAppointment = {
            id: Date.now(),
            doctor: modal.querySelector("#appointment-doctor").value.trim(),
            date: dateInput.value,
            time: modal.querySelector("#appointment-time").value,
            purpose: modal.querySelector("#appointment-purpose").value.trim()
        };

        if (
            !newAppointment.doctor ||
            !newAppointment.date ||
            !newAppointment.time ||
            !newAppointment.purpose
        ) {
            alert("Please complete all appointment fields.");
            return;
        }

        appointments.unshift(newAppointment);

        if (saveData(STORAGE_KEYS.appointments, appointments)) {
            form.reset();
            dateInput.min = localToday;
            renderAppointments(list);
        }
    });

    list.addEventListener("click", function (event) {
        const button = event.target.closest("[data-cancel-appointment]");
        if (!button) return;

        const id = Number(button.dataset.cancelAppointment);

        const updated = readData(STORAGE_KEYS.appointments)
            .filter(item => item.id !== id);

        if (saveData(STORAGE_KEYS.appointments, updated)) {
            renderAppointments(list);
        }
    });
}

function renderAppointments(container) {
    const appointments = readData(STORAGE_KEYS.appointments);

    if (appointments.length === 0) {
        container.innerHTML = "<p>No appointments added yet.</p>";
        return;
    }

    container.innerHTML = appointments.map(item => `
        <div class="demo-item">
            <div>
                <strong>${escapeHTML(item.doctor)}</strong>
                <p>${escapeHTML(item.date)} · ${escapeHTML(item.time)}</p>
                <p>${escapeHTML(item.purpose)}</p>
            </div>
            <button class="delete-btn" data-cancel-appointment="${item.id}" type="button">
                Cancel
            </button>
        </div>
    `).join("");
}

/* HEALTH LIBRARY */

function openLibrary() {
    const topics = [
        {
            title: "Understanding Hydration",
            description: "Learn why water is important for temperature regulation, digestion and normal body functions."
        },
        {
            title: "Healthy Sleep Habits",
            description: "Explore how consistent sleep routines support learning, memory and general wellbeing."
        },
        {
            title: "Balanced Nutrition",
            description: "Understand the role of different food groups and essential nutrients in a balanced diet."
        },
        {
            title: "Physical Activity",
            description: "Discover how regular movement supports cardiovascular health, strength and wellbeing."
        },
        {
            title: "Heart Health Basics",
            description: "Learn general information about the cardiovascular system and habits that support heart health."
        },
        {
            title: "Mental Wellbeing",
            description: "Explore the importance of emotional wellbeing, healthy routines and seeking support when needed."
        }
    ];

    const modal = createModal(
        "MEDISENSE Health Library",
        `
        <div class="demo-note">
            Educational information only. These topics are not a substitute for professional advice.
        </div>

        <div id="library-list">
            ${topics.map((topic, index) => `
                <div class="library-item">
                    <button type="button" data-library-topic="${index}">
                        ${escapeHTML(topic.title)}　＋
                    </button>
                    <p id="library-description-${index}" hidden>
                        ${escapeHTML(topic.description)}
                    </p>
                </div>
            `).join("")}
        </div>
        `
    );

    const libraryList = modal.querySelector("#library-list");

    libraryList.addEventListener("click", function (event) {
        const button = event.target.closest("[data-library-topic]");
        if (!button) return;

        const index = Number(button.dataset.libraryTopic);
        const description = modal.querySelector("#library-description-" + index);

        description.hidden = !description.hidden;
        button.textContent = topics[index].title + (description.hidden ? "　＋" : "　−");
    });
}

/* DASHBOARD */

function openDashboard() {
    const records = readData(STORAGE_KEYS.records);
    const appointments = readData(STORAGE_KEYS.appointments);

    const modal = createModal(
        "My MEDISENSE Dashboard",
        `
        <div class="demo-note">
            Welcome to your demonstration dashboard. Your sample data is stored in this browser.
        </div>

        <div class="dashboard-grid">
            <div class="stat-card">
                <strong>${records.length}</strong>
                <span>Medical Records</span>
            </div>

            <div class="stat-card">
                <strong>${appointments.length}</strong>
                <span>Appointments</span>
            </div>
        </div>

        <h3 class="list-heading">Quick Access</h3>

        <div class="demo-form">
            <button class="demo-btn" data-dashboard-open="Medical Records">Open Medical Records</button>
            <button class="demo-btn" data-dashboard-open="Appointments">Open Appointments</button>
            <button class="demo-btn" data-dashboard-open="AI Health Assistant">Open AI Assistant</button>
            <button class="demo-btn" data-dashboard-open="Health Library">Open Health Library</button>
        </div>
        `
    );

    modal.querySelectorAll("[data-dashboard-open]").forEach(button => {
        button.addEventListener("click", function () {
            const feature = button.dataset.dashboardOpen;
            closeModal();
            showMessage(feature);
        });
    });
}

/* SAFE HTML TEXT */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}

/* FEATURE NAVIGATION */

function showMessage(feature) {
    switch (feature) {
        case "AI Health Assistant":
            openAssistant();
            break;

        case "Medical Records":
            openRecords();
            break;

        case "Appointments":
            openAppointments();
            break;

        case "Health Library":
            openLibrary();
            break;

        case "Dashboard":
            openDashboard();
            break;

        default:
            console.warn("Unknown MEDISENSE feature:", feature);
    }
}

/* CLICK HANDLERS */

document.addEventListener("click", function (event) {
    const featureButton = event.target.closest("[data-feature]");

    if (featureButton) {
        showMessage(featureButton.dataset.feature);
        return;
    }

    const scrollButton = event.target.closest("[data-scroll]");

    if (scrollButton) {
        const target = document.getElementById(scrollButton.dataset.scroll);

        if (target) {
            target.scrollIntoView({ behavior: "smooth" });
        }
    }
});

/* ESCAPE KEY CLOSES POPUP */

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeModal();
    }
});

/* MAKE FUNCTIONS AVAILABLE FOR TESTING */

window.showMessage = showMessage;
window.openAssistant = openAssistant;
window.openRecords = openRecords;
window.openAppointments = openAppointments;
window.openLibrary = openLibrary;
window.openDashboard = openDashboard;

console.log("MEDISENSE interactive prototype loaded successfully.");
