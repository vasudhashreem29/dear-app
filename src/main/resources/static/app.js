const BASE_URL = `${window.location.origin}/users`;
let LOGGED_IN_USER = null;
let CACHED_USERS = [];

function toUsers(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.body)) return data.body;
    if (data && data.body && typeof data.body === "object") return [data.body];
    return [];
}

async function readJsonOrText(res) {
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        return await res.json();
    }
    return await res.text();
}

function toggleAuth(type) {
    document.getElementById("loginForm").style.display = type === "login" ? "block" : "none";
    document.getElementById("regForm").style.display = type === "reg" ? "block" : "none";
}

async function doLogin() {
    const name = document.getElementById("loginName").value.trim();
    const email = document.getElementById("loginEmail").value.trim();
    if (!name || !email) return alert("Enter both name and email.");

    try {
        const res = await fetch(`${BASE_URL}/all`);
        const result = await readJsonOrText(res);
        const users = toUsers(result);
        LOGGED_IN_USER = users.find(
            (u) => u.name?.toLowerCase() === name.toLowerCase() && u.email?.toLowerCase() === email.toLowerCase()
        );

        if (!LOGGED_IN_USER) return alert("Invalid credentials. Register first if needed.");

        document.getElementById("authScreen").style.display = "none";
        document.getElementById("mainDashboard").style.display = "block";
        document.getElementById("welcomeUser").innerText = `Hi, ${LOGGED_IN_USER.name}`;
        await loadFeed("all");
        await loadBestMatches();
    } catch (e) {
        alert("Server error. Ensure backend is running.");
    }
}

async function doRegister() {
    const userObj = {
        name: document.getElementById("regName").value.trim(),
        email: document.getElementById("regEmail").value.trim(),
        age: parseInt(document.getElementById("regAge").value, 10),
        gender: document.getElementById("regGender").value,
        intrests: (document.getElementById("regInterests").value || "")
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
    };

    if (!userObj.name || !userObj.email || Number.isNaN(userObj.age)) {
        return alert("Name, email and age are required.");
    }

    try {
        const res = await fetch(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userObj)
        });
        if (!res.ok) return alert("Registration failed.");
        alert("Registered successfully. Please login.");
        toggleAuth("login");
    } catch (e) {
        alert("Connection error. Backend may be offline.");
    }
}

async function searchByName() {
    const query = document.getElementById("searchName").value.trim();
    if (!query) return loadFeed("all");
    const endpoint = query.includes("@") ? `${BASE_URL}/search/email/${query}` : `${BASE_URL}/search/name/${query}`;
    try {
        const res = await fetch(endpoint);
        const result = await readJsonOrText(res);
        renderUI(toUsers(result), "user-feed");
    } catch (e) {
        console.error(e);
    }
}

async function filterByAge() {
    const min = document.getElementById("minAge").value;
    const max = document.getElementById("maxAge").value;
    if (!min || !max) return alert("Please set both Min and Max age.");
    try {
        const res = await fetch(`${BASE_URL}/age/${min}/${max}`);
        const result = await readJsonOrText(res);
        renderUI(toUsers(result), "user-feed");
    } catch (e) {
        console.error(e);
    }
}

async function loadFeed(path) {
    try {
        const res = await fetch(`${BASE_URL}/${path}`);
        const result = await readJsonOrText(res);
        const users = toUsers(result);
        CACHED_USERS = users;
        renderUI(users, "user-feed");
    } catch (e) {
        console.error(e);
    }
}

async function loadBestMatches() {
    if (!LOGGED_IN_USER?.id) return;
    try {
        const res = await fetch(`${BASE_URL}/best-match/${LOGGED_IN_USER.id}/3`);
        const result = await readJsonOrText(res);
        const matches = toUsers(result);
        const list = document.getElementById("match-list");
        list.innerHTML = "";
        CACHED_USERS = [...CACHED_USERS, ...matches];

        matches.forEach((u) => {
            list.innerHTML += `
                <div class="list-group-item d-flex align-items-center justify-content-between bg-transparent border-0 px-0 mb-2">
                    <div class="d-flex align-items-center">
                        <div class="rounded-circle bg-danger text-white me-2 d-flex align-items-center justify-content-center shadow-sm" style="width:35px; height:35px; font-size:0.7rem; font-weight:bold;">
                            ${u.name?.charAt(0) || "U"}
                        </div>
                        <div>
                            <div class="fw-bold small">${u.name || "Unknown"}</div>
                            <div class="text-muted" style="font-size:0.6rem;">Interest Match</div>
                        </div>
                    </div>
                    <button class="btn btn-link btn-sm text-danger p-0 fw-bold" onclick="showDetails(${u.id})">View</button>
                </div>`;
        });
    } catch (e) {
        console.error(e);
    }
}

async function deleteUser(id) {
    if (!confirm("Permanently delete this profile?")) return;
    try {
        const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
        if (!res.ok) return alert("Delete failed.");
        alert("Profile deleted.");
        await loadFeed("all");
        await loadBestMatches();
    } catch (e) {
        alert("Server error while deleting.");
    }
}

function renderUI(users, targetId) {
    const target = document.getElementById(targetId);
    if (!users.length) {
        target.innerHTML = "<p class='text-center mt-5 text-muted small'>No results found.</p>";
        return;
    }

    target.innerHTML = "";
    users.forEach((u) => {
        const tags = Array.isArray(u.intrests) ? u.intrests.map((i) => `<span class="interest-tag">${i}</span>`).join("") : "";
        target.innerHTML += `
            <div class="col-md-6">
                <div class="card glass-card p-3 h-100 shadow-sm user-card">
                    <div class="d-flex justify-content-between mb-2">
                        <h6 class="fw-bold mb-0">${u.name || "Unknown"}, ${u.age ?? "-"}</h6>
                        <div class="d-flex gap-2">
                            <span class="badge ${u.gender === "MALE" ? "bg-primary" : "bg-danger"} rounded-pill" style="font-size:0.6rem;">${u.gender || "NA"}</span>
                            <button class="btn btn-sm p-0 text-muted" onclick="deleteUser(${u.id})">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                    <div class="mb-3">${tags}</div>
                    <button class="btn btn-sm btn-dear rounded-pill mt-auto shadow-sm" onclick="showDetails(${u.id})">
                        View Full Profile
                    </button>
                </div>
            </div>`;
    });
}

function showDetails(id) {
    const user = CACHED_USERS.find((u) => u.id == id);
    if (!user) return;
    document.getElementById("detailAvatar").innerText = user.name?.charAt(0) || "U";
    document.getElementById("detailName").innerText = user.name || "Unknown";
    document.getElementById("detailSub").innerText = `${user.gender || "NA"} • ${user.age ?? "-"} Years Old`;
    document.getElementById("detailEmail").innerText = user.email || "Not provided";
    document.getElementById("detailPhone").innerText = user.phone || "Privacy Protected";
    document.getElementById("detailInterests").innerHTML = Array.isArray(user.intrests) && user.intrests.length
        ? user.intrests.map((i) => `<span class="interest-tag">${i}</span>`).join("")
        : "<p class='small text-muted'>No specific interests added.</p>";
    new bootstrap.Modal(document.getElementById("detailsModal")).show();
}
