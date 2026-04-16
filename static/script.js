let dataTable = [];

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
        renderTable();
    });
}

// RENDER TABLE
function renderTable() {
    let tbody = document.getElementById("tbody");
    tbody.innerHTML = "";

    dataTable.forEach((row, i) => {
        let tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${i+1}</td>
            <td>${row.service}</td>
            <td><input value="${row.branch}" ${row.locked ? "disabled":""}
                onchange="updateBranch(${i}, this.value)"></td>

            <td>
                <button onclick="validate(${i}, true)">Yes</button>
                <button onclick="validate(${i}, false)">No</button>
            </td>

            <td>
                <button onclick="processRow(${i})" ${!row.locked ? "disabled":""}>
                    Create Repo
                </button>
            </td>

            <td id="status-${i}">${row.status}</td>
        `;

        tbody.appendChild(tr);
    });
}

function updateBranch(i, val) {
    dataTable[i].branch = val;
}

function validate(i, val) {
    dataTable[i].locked = val;
    renderTable();
}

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
        if (data.status === "completed") {
            status.innerHTML = "✔ Done";
        } else {
            status.innerHTML = "❌ Failed";
        }
    });
}
