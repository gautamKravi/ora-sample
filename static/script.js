let dataTable = [];

let success = 0;
let failed = 0;

// INIT ORG
window.onload = function() {
    fetch("/init_org")
    .then(res => res.json())
    .then(data => {
        document.getElementById("orgName").innerText = data.org;
    });
};

// UPLOAD
function uploadFile() {
    let file = document.getElementById("fileInput").files[0];

    let formData = new FormData();
    formData.append("file", file);

    fetch("/upload", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        dataTable = data;
        document.getElementById("total").innerText = data.length;

        document.getElementById("uploadBtn").disabled = true;

        renderTable();
    });
}

// TABLE
function renderTable() {
    let tbody = document.getElementById("tbody");
    tbody.innerHTML = "";

    dataTable.forEach((row, i) => {
        let tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${i+1}</td>
            <td>${row.service}</td>
            <td>${row.branch}</td>
            <td id="status-${i}">${row.status}</td>
            <td>
                <button onclick="processRow(${i})">Run</button>
            </td>
        `;

        tbody.appendChild(tr);
    });
}

// PROCESS
function processRow(i) {
    let row = dataTable[i];
    let status = document.getElementById(`status-${i}`);

    status.innerHTML = "⏳ Processing...";

    fetch("/process", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify(row)
    })
    .then(res => res.json())
    .then(data => {

        if (data.status === "exists") {
            status.innerHTML = "⚠️ Repository already created";
        }
        else if (data.status === "completed") {
            status.innerHTML = "✔ Success";
            success++;
        } else {
            status.innerHTML = "❌ Failed";
            failed++;
        }

        updateStats();
    });
}

function updateStats() {
    document.getElementById("success").innerText = success;
    document.getElementById("failed").innerText = failed;
}
