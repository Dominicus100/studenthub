
const API_URL = "/students/";

const tableBody = document.getElementById("studentTableBody");
const totalStudents = document.getElementById("totalStudents");
const emptyMessage = document.getElementById("emptyMessage");
const modal = document.getElementById("studentModal");
const form = document.getElementById("studentForm");

let editingId = null;

async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load student records.");
        }

        const students = await response.json();

        tableBody.innerHTML = "";

        totalStudents.textContent = students.length;
        emptyMessage.style.display = students.length === 0 ? "block" : "none";

        students.forEach(student => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${student.id}</td>
                <td>${escapeHTML(student.first_name)}</td>
                <td>${escapeHTML(student.last_name)}</td>
                <td>${escapeHTML(student.email)}</td>
                <td>${escapeHTML(student.course)}</td>
                <td class="action-buttons">
                    <button class="edit-btn" data-action="edit">Edit</button>
                    <button class="delete-btn" data-action="delete">Delete</button>
                </td>
            `;

            row.querySelector('[data-action="edit"]').addEventListener("click", function() {
                editStudent(student);
            });

            row.querySelector('[data-action="delete"]').addEventListener("click", function() {
                deleteStudent(student.id);
            });

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function openModal() {
    editingId = null;
    form.reset();

    document.querySelector(".modal-header h2").textContent = "Add New Student";
    form.querySelector('button[type="submit"]').textContent = "Save Student";

    modal.style.display = "flex";
}

function closeModal() {
    modal.style.display = "none";
    form.reset();
    editingId = null;
}

function editStudent(student) {
    editingId = student.id;

    document.getElementById("firstName").value = student.first_name;
    document.getElementById("lastName").value = student.last_name;
    document.getElementById("email").value = student.email;
    document.getElementById("course").value = student.course;

    document.querySelector(".modal-header h2").textContent = "Edit Student";
    form.querySelector('button[type="submit"]').textContent = "Update Student";

    modal.style.display = "flex";
}

async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete student.");
        }

        await loadStudents();

        alert("Student deleted successfully!");

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

document.getElementById("addStudentBtn").addEventListener("click", openModal);

document.getElementById("closeModal").addEventListener("click", closeModal);

document.getElementById("cancelBtn").addEventListener("click", closeModal);

modal.addEventListener("click", function(event) {
    if (event.target === modal) {
        closeModal();
    }
});

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const studentData = {
        first_name: document.getElementById("firstName").value.trim(),
        last_name: document.getElementById("lastName").value.trim(),
        email: document.getElementById("email").value.trim(),
        course: document.getElementById("course").value.trim()
    };

    try {
        const response = await fetch(
            editingId !== null ? `${API_URL}${editingId}` : API_URL,
            {
                method: editingId !== null ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof result.detail === "string"
                    ? result.detail
                    : result.detail?.[0]?.msg || "Unable to save student."
            );
        }

        const wasEditing = editingId !== null;

        closeModal();
        await loadStudents();

        alert(wasEditing
            ? "Student updated successfully!"
            : "Student added successfully!"
        );

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});

loadStudents();
