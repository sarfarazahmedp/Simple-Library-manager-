// 1. Page Load hote hi purani saved books dikhao
window.onload = function() {
    loadBooksFromStorage();
};

// 2. File ka naam dikhana jab user file select kare
document.getElementById('bookFile').addEventListener('change', function(e) {
    let fileName = e.target.files[0] ? e.target.files[0].name : 'Click to Upload Book (PDF/Doc)';
    // Agar naam lamba ho to chota kardo
    if(fileName.length > 25) fileName = fileName.substring(0, 25) + '...';
    document.getElementById('fileName').textContent = fileName;
    document.getElementById('fileName').style.color = "#2c3e50";
});

// 3. Book Add karne ka function
function addBook() {
    let title = document.getElementById('title').value;
    let author = document.getElementById('author').value;
    let isbn = document.getElementById('isbn').value;
    let fileInput = document.getElementById('bookFile');
    let file = fileInput.files[0];

    // Validation: Agar khali ho to roko
    if(title === "" || author === "") {
        alert("Please Title aur Author zaroor likhein!");
        return;
    }

    let bookId = Date.now(); // Unique ID

    if(file) {
        // Agar file hai to usay read karo (Base64 format mein)
        let reader = new FileReader();
        reader.onload = function(e) {
            // File ka data object banaya
            let fileData = {
                name: file.name,
                type: file.type,
                data: e.target.result // Asli file ka content
            };
            
            // Save aur Display
            saveBook(bookId, title, author, isbn, fileData);
            displayBook(bookId, title, author, isbn, fileData);
            clearInputs();
        };
        // File ko text ki tarah parhna shuru karo
        reader.readAsDataURL(file);
    } else {
        // Agar file nahi hai
        saveBook(bookId, title, author, isbn, null);
        displayBook(bookId, title, author, isbn, null);
        clearInputs();
    }
}

// 4. Table mein row add karna
function displayBook(id, title, author, isbn, fileData) {
    let table = document.getElementById('book-list');
    
    // File button logic
    let fileBtn = '';
    if(fileData) {
        fileBtn = `<button class="view-btn" onclick="openBook(${id})"><i class="fa-solid fa-eye"></i> Read</button>`;
    } else {
        fileBtn = `<span style="color:#aaa; font-size:0.8rem;">No File</span>`;
    }

    let newRow = `
        <tr data-id="${id}">
            <td><strong>${title}</strong><br><small style="color:#777">ISBN: ${isbn}</small></td>
            <td>${author}</td>
            <td>${fileBtn}</td>
            <td>
                <button class="delete-btn" onclick="deleteRow(${id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `;

    table.insertAdjacentHTML('beforeend', newRow);
}

// 5. Local Storage mein save karna
function saveBook(id, title, author, isbn, fileData) {
    try {
        let books = JSON.parse(localStorage.getItem('myLibraryBooks')) || [];
        books.push({ id, title, author, isbn, file: fileData });
        localStorage.setItem('myLibraryBooks', JSON.stringify(books));
    } catch (e) {
        alert("Storage Full! Barri file upload nahi ho sakti.");
        console.error(e);
    }
}

// 6. Local Storage se load karna
function loadBooksFromStorage() {
    let books = JSON.parse(localStorage.getItem('myLibraryBooks')) || [];
    books.forEach(book => {
        displayBook(book.id, book.title, book.author, book.isbn, book.file);
    });
}

// 7. Book Open karna (New Tab mein)
function openBook(id) {
    let books = JSON.parse(localStorage.getItem('myLibraryBooks')) || [];
    let book = books.find(b => b.id == id);
    
    if(book && book.file) {
        let win = window.open();
        win.document.write(`
            <html>
                <head><title>${book.title}</title></head>
                <body style="margin:0; background:#333; display:flex; justify-content:center; align-items:center; height:100vh;">
                    <iframe src="${book.file.data}" style="width:100%; height:100%; border:none;"></iframe>
                </body>
            </html>
        `);
    } else {
        alert("File corrupt ya missing hai!");
    }
}

// 8. Delete karna
function deleteRow(id) {
    if(confirm("Are you sure you want to delete?")) {
        // UI se hatana
        let row = document.querySelector(`tr[data-id="${id}"]`);
        if(row) row.remove();
        
        // Storage se hatana
        let books = JSON.parse(localStorage.getItem('myLibraryBooks')) || [];
        books = books.filter(b => b.id != id);
        localStorage.setItem('myLibraryBooks', JSON.stringify(books));
    }
}

// 9. Form saaf karna
function clearInputs() {
    document.getElementById('title').value = "";
    document.getElementById('author').value = "";
    document.getElementById('isbn').value = "";
    document.getElementById('bookFile').value = "";
    document.getElementById('fileName').textContent = "Click to Upload Book (PDF/Doc)";
    document.getElementById('fileName').style.color = "#7f8c8d";
}
