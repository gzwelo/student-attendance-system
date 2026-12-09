// Sample list ng students
var students = [
    { id: "2024-101", name: "Zech Wyatt Gacelo", course: "BSIT 2-B" },
    { id: "2024-102", name: "Drei Garciano", course: "BSIT 2-B" },
    { id: "2024-103", name: "Keith Echenique", course: "BSIT 2-B" },
    { id: "2024-104", name: "David Hernandez", course: "BSIT 2-B" },

];

var attendanceRecords = {};
var attendanceDraft = {};
var editingIndex = -1;
var selectedSeatIndex = -1;
var rowLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Kuha ng saved data sa browser pagbukas
function loadData() {
    var savedStudents = localStorage.getItem("students");
    var savedAttendance = localStorage.getItem("attendanceRecords");

    if (savedStudents) {
        students = JSON.parse(savedStudents);
    }
    if (savedAttendance) {
        attendanceRecords = JSON.parse(savedAttendance);
    }

    sortStudents();
}

function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendanceRecords", JSON.stringify(attendanceRecords));
}

// I-sort A-Z para tugma sa alphabetical seating
function sortStudents() {
    students.sort(function(a, b) {
        var nameA = a.name.toLowerCase();
        var nameB = b.name.toLowerCase();

        if (nameA < nameB) return -1;
        if (nameA > nameB) return 1;
        return 0;
    });
}

function getSeatCode(index) {
    var row = Math.floor(index / 14);
    var col = (index % 14) + 1;
    return rowLetters[row] + col;
}

function getToday() {
    var today = new Date();
    var year = today.getFullYear();
    var month = today.getMonth() + 1;
    var day = today.getDate();

    if (month < 10) month = "0" + month;
    if (day < 10) day = "0" + day;

    return year + "-" + month + "-" + day;
}

// Login at Logout
function loginUser(event) {
    event.preventDefault();

    var username = document.getElementById("username").value.trim();
    var password = document.getElementById("password").value;
    var error = document.getElementById("loginError");

    if (username === "teacher" && password === "1234") {
        error.textContent = "";
        document.getElementById("loginPage").classList.add("hidden");
        document.getElementById("mainPage").classList.remove("hidden");
        showPage("dashboardPage", document.getElementById("dashBtn"));
    } else {
        error.textContent = "Wrong username or password.";
    }
}

function logout() {
    document.getElementById("mainPage").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    document.getElementById("loginError").textContent = "";
    closeSeatModal();
    closeFormModal();
}

// Lipat ng tab
function showPage(pageId, clickedButton) {
    var sections = document.querySelectorAll("main section");
    for (var i = 0; i < sections.length; i++) {
        sections[i].classList.add("hidden");
    }
    document.getElementById(pageId).classList.remove("hidden");

    var navButtons = document.querySelectorAll(".navLinks button");
    for (var j = 0; j < navButtons.length; j++) {
        navButtons[j].classList.remove("active");
    }
    if (clickedButton) {
        clickedButton.classList.add("active");
    }

    if (pageId === "dashboardPage") {
        updateDashboard();
    } else if (pageId === "studentsPage") {
        displaySeatPlan();
    } else if (pageId === "attendancePage") {
        if (document.getElementById("attendanceDate").value === "") {
            document.getElementById("attendanceDate").value = getToday();
        }
        loadAttendance();
    }
}

// Dashboard totals
function updateDashboard() {
    var today = getToday();
    var records = attendanceRecords[today] || {};
    var present = 0;
    var late = 0;
    var absent = 0;

    for (var i = 0; i < students.length; i++) {
        var status = records[students[i].id];
        if (status === "present") present++;
        else if (status === "late") late++;
        else if (status === "absent") absent++;
    }

    document.getElementById("totalStudents").textContent = students.length;
    document.getElementById("totalPresent").textContent = present;
    document.getElementById("totalLate").textContent = late;
    document.getElementById("totalAbsent").textContent = absent;
    document.getElementById("dashboardDate").textContent = "Today: " + today;
}

// Seat plan (4 - 6 - 4 per row)
function displaySeatPlan() {
    sortStudents();

    var today = getToday();
    var records = attendanceRecords[today] || {};
    var grid = document.getElementById("seatGrid");
    grid.innerHTML = "";

    var totalRows = Math.ceil(students.length / 14);
    if (totalRows < 5) {
        totalRows = 5;
    }

    var groups = [4, 6, 4];

    for (var r = 0; r < totalRows; r++) {
        var rowDiv = document.createElement("div");
        rowDiv.className = "seatRow";

        var label = document.createElement("div");
        label.className = "rowLabel";
        label.textContent = rowLetters[r];
        rowDiv.appendChild(label);

        var seatOffset = 0;

        for (var g = 0; g < groups.length; g++) {
            var groupDiv = document.createElement("div");
            groupDiv.className = "seatGroup";

            for (var s = 0; s < groups[g]; s++) {
                var index = (r * 14) + seatOffset;
                seatOffset++;

                if (index < students.length) {
                    var student = students[index];
                    var status = records[student.id] || "";

                    var wrap = document.createElement("div");
                    wrap.className = "seatWrap";

                    var btn = document.createElement("button");
                    btn.className = "seat seatUnmarked";
                    if (status === "present") btn.className = "seat seatPresent";
                    else if (status === "late") btn.className = "seat seatLate";
                    else if (status === "absent") btn.className = "seat seatAbsent";

                    btn.setAttribute("onclick", "openSeatModal(" + index + ")");

                    // Maliit na box na lalabas pag hover
                    var hoverBox = document.createElement("div");
                    hoverBox.className = "seatHover";

                    var line1 = document.createElement("b");
                    line1.textContent = student.name;
                    var line2 = document.createElement("div");
                    line2.textContent = getSeatCode(index) + " | " + student.id;
                    var line3 = document.createElement("div");
                    line3.textContent = student.course + " - " + (status || "Not marked");

                    hoverBox.appendChild(line1);
                    hoverBox.appendChild(line2);
                    hoverBox.appendChild(line3);

                    wrap.appendChild(btn);
                    wrap.appendChild(hoverBox);
                    groupDiv.appendChild(wrap);
                } else {
                    var emptyBtn = document.createElement("button");
                    emptyBtn.className = "seat seatEmpty";
                    emptyBtn.disabled = true;
                    groupDiv.appendChild(emptyBtn);
                }
            }

            rowDiv.appendChild(groupDiv);
        }

        grid.appendChild(rowDiv);
    }
}

// Seat modal (left click)
function openSeatModal(index) {
    selectedSeatIndex = index;

    var student = students[index];
    var today = getToday();
    var records = attendanceRecords[today] || {};
    var status = records[student.id] || "";

    document.getElementById("seatModalName").textContent = student.name;
    document.getElementById("seatModalCode").textContent = getSeatCode(index);
    document.getElementById("seatModalId").textContent = student.id;
    document.getElementById("seatModalCourse").textContent = student.course;
    document.getElementById("seatModalStatus").textContent = status || "Not marked";

    document.getElementById("btnPresent").className = status === "present" ? "statusButton selectedPresent" : "statusButton";
    document.getElementById("btnLate").className = status === "late" ? "statusButton selectedLate" : "statusButton";
    document.getElementById("btnAbsent").className = status === "absent" ? "statusButton selectedAbsent" : "statusButton";

    document.getElementById("seatModalBg").classList.remove("hidden");
}

function closeSeatModal() {
    document.getElementById("seatModalBg").classList.add("hidden");
}

function markSeat(status) {
    var today = getToday();
    var student = students[selectedSeatIndex];

    if (!attendanceRecords[today]) {
        attendanceRecords[today] = {};
    }
    attendanceRecords[today][student.id] = status;

    saveData();
    closeSeatModal();
    displaySeatPlan();
    updateDashboard();
}

function editSelectedStudent() {
    closeSeatModal();
    openStudentForm(selectedSeatIndex);
}

function deleteSelectedStudent() {
    if (confirm("Are you sure you want to delete this student?")) {
        var deletedId = students[selectedSeatIndex].id;
        students.splice(selectedSeatIndex, 1);

        for (var date in attendanceRecords) {
            delete attendanceRecords[date][deletedId];
        }

        saveData();
        closeSeatModal();
        displaySeatPlan();
        updateDashboard();
    }
}

// Add / Edit Student modal
function openStudentForm(index) {
    editingIndex = index;

    var idInput = document.getElementById("studentId");
    var nameInput = document.getElementById("studentName");
    var courseInput = document.getElementById("studentCourse");

    document.getElementById("formError").textContent = "";

    if (index === -1) {
        document.getElementById("formTitle").textContent = "Add Student";
        idInput.value = "";
        nameInput.value = "";
        courseInput.value = "";
        idInput.readOnly = false;
    } else {
        document.getElementById("formTitle").textContent = "Edit Student";
        idInput.value = students[index].id;
        nameInput.value = students[index].name;
        courseInput.value = students[index].course;
        idInput.readOnly = true;
    }

    document.getElementById("formModalBg").classList.remove("hidden");
}

function closeFormModal() {
    document.getElementById("formModalBg").classList.add("hidden");
}

function saveStudent(event) {
    event.preventDefault();

    var id = document.getElementById("studentId").value.trim();
    var name = document.getElementById("studentName").value.trim();
    var course = document.getElementById("studentCourse").value.trim();
    var error = document.getElementById("formError");

    if (id === "" || name === "" || course === "") {
        error.textContent = "Please fill in all fields.";
        return;
    }

    if (editingIndex === -1) {
        for (var i = 0; i < students.length; i++) {
            if (students[i].id === id) {
                error.textContent = "Student ID already exists.";
                return;
            }
        }
        students.push({ id: id, name: name, course: course });
    } else {
        students[editingIndex].name = name;
        students[editingIndex].course = course;
    }

    sortStudents();
    saveData();
    closeFormModal();
    displaySeatPlan();
    updateDashboard();
}

// Attendance Monitoring page
function loadAttendance() {
    sortStudents();

    var date = document.getElementById("attendanceDate").value;
    var saved = attendanceRecords[date];
    var note = document.getElementById("attendanceNote");

    attendanceDraft = {};

    if (saved) {
        note.textContent = "Saved attendance for " + date;
        for (var i = 0; i < students.length; i++) {
            attendanceDraft[students[i].id] = saved[students[i].id] || "";
        }
    } else {
        note.textContent = date ? "Not saved yet for " + date : "Please choose a date.";
        for (var j = 0; j < students.length; j++) {
            attendanceDraft[students[j].id] = "";
        }
    }

    displayAttendance();
}

function displayAttendance() {
    var table = document.getElementById("attendanceTable");
    table.innerHTML = "";

    if (students.length === 0) {
        table.innerHTML = "<tr><td colspan='3'>No students added yet.</td></tr>";
        return;
    }

    for (var i = 0; i < students.length; i++) {
        var student = students[i];
        var status = attendanceDraft[student.id];

        var row = document.createElement("tr");

        var tdNum = document.createElement("td");
        tdNum.textContent = i + 1;

        var tdInfo = document.createElement("td");
        var nameDiv = document.createElement("div");
        nameDiv.textContent = student.name;
        var subDiv = document.createElement("small");
        subDiv.textContent = student.id + " - Seat " + getSeatCode(i);
        tdInfo.appendChild(nameDiv);
        tdInfo.appendChild(subDiv);

        var tdBtns = document.createElement("td");
        var statuses = ["present", "late", "absent"];
        var labels = ["Present", "Late", "Absent"];

        for (var k = 0; k < statuses.length; k++) {
            var btn = document.createElement("button");
            btn.textContent = labels[k];
            btn.className = "statusButton";

            if (status === "present" && statuses[k] === "present") btn.className += " selectedPresent";
            if (status === "late" && statuses[k] === "late") btn.className += " selectedLate";
            if (status === "absent" && statuses[k] === "absent") btn.className += " selectedAbsent";

            btn.setAttribute("onclick", "changeStatus(" + i + ", '" + statuses[k] + "')");
            tdBtns.appendChild(btn);
        }

        row.appendChild(tdNum);
        row.appendChild(tdInfo);
        row.appendChild(tdBtns);
        table.appendChild(row);
    }
}

function changeStatus(index, newStatus) {
    attendanceDraft[students[index].id] = newStatus;
    displayAttendance();
}

function useToday() {
    document.getElementById("attendanceDate").value = getToday();
    loadAttendance();
}

function saveAttendance() {
    var date = document.getElementById("attendanceDate").value;

    if (date === "") {
        alert("Please select a date.");
        return;
    }
    if (students.length === 0) {
        alert("No students to save.");
        return;
    }

    for (var i = 0; i < students.length; i++) {
        if (!attendanceDraft[students[i].id]) {
            alert("Please mark attendance for all students.");
            return;
        }
    }

    attendanceRecords[date] = {};
    for (var j = 0; j < students.length; j++) {
        var id = students[j].id;
        attendanceRecords[date][id] = attendanceDraft[id];
    }

    saveData();
    loadAttendance();
    updateDashboard();
    alert("Attendance saved.");
}

loadData();