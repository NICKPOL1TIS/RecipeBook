// =========================================================================
// GLOBAL STATE
// =========================================================================
let globalIsLoggedIn = false;

// =========================================================================
// AUTH CHECK (Έλεγχος Σύνδεσης)
// =========================================================================
async function checkAuthStatus() {
    const response = await fetch("api/check_auth.php");
    const data = await response.json();
    globalIsLoggedIn = data.logged_in;

    const authSection = document.getElementById("authSection");
    const dashboardSection = document.getElementById("dashboardSection");

    if (globalIsLoggedIn) {
        authSection.style.display = "none";
        dashboardSection.style.display = "block";
    } else {
        authSection.style.display = "block";
        dashboardSection.style.display = "none";
    }
    
    // Πάντα φορτώνουμε τις συνταγές, είτε είναι επισκέπτης είτε συνδεδεμένος χρήστης
    loadRecipes(); 
}

// =========================================================================
// LOAD RECIPES (Φόρτωση Συνταγών)
// =========================================================================
async function loadRecipes() {
    const list = document.getElementById("recipeList");
    const response = await fetch("api/get_recipes.php");
    const recipes = await response.json();

    list.innerHTML = ""; // Καθαρίζουμε το παλιό περιεχόμενο

    if (recipes.length === 0) {
        list.innerHTML = "<p class='loading-text'>Δεν υπάρχουν συνταγές ακόμα! Γίνε ο πρώτος που θα ανεβάσει.</p>";
        return;
    }

    recipes.forEach((recipe) => {
        const card = document.createElement("div");
        card.className = "recipe-card";

        let imageHTML = recipe.image_path
            ? `<img src="uploads/${recipe.image_path}" alt="Εικόνα Συνταγής">`
            : "";

        let detailsHTML = `
            <p><span class="section-label">Υλικά</span><br>${recipe.ingredients}</p>
            <p><span class="section-label">Εκτέλεση</span><br>${recipe.instructions}</p>
        `;

        let commentsHTML = `<div style="background:#f8f9fa; padding:10px; border-radius: 6px; margin-top:15px; font-size: 14px;">`;
        if (recipe.comments.length > 0) {
            recipe.comments.forEach((c) => {
                commentsHTML += `<p style="margin:5px 0;"><strong>${c.username}:</strong> ${c.comment_text}</p>`;
            });
        } else {
            commentsHTML += `<p style="margin:0; color:#888;">Δεν υπάρχουν σχόλια ακόμα.</p>`;
        }
        commentsHTML += `</div>`;

        let interactionHTML = "";
        if (globalIsLoggedIn) {
            interactionHTML = `
                <div class="add-comment-form">
                    <input type="text" id="commentInput_${recipe.id}" placeholder="Γράψε ένα σχόλιο...">
                    <button onclick="sendComment(${recipe.id})" class="btn-success">Αποστολή</button>
                </div>
                <button onclick="sendLike(${recipe.id})" class="like-btn" style="margin-top: 10px; width: 100%;">
                    ❤ Like (${recipe.likes})
                </button>
            `;
        } else {
            interactionHTML = `<p class="guest-banner"><em>Συνδεθείτε για να κάνετε Like και να σχολιάσετε.</em></p>`;
        }

        card.innerHTML = `
            ${imageHTML}
            <h4>${recipe.title}</h4>
            <p style="color:#888; font-size: 13px;">από <strong>${recipe.username}</strong></p>
            <p>${recipe.description}</p>
            ${detailsHTML}
            ${commentsHTML}
            ${interactionHTML}
        `;

        list.appendChild(card);
    });
}

// =========================================================================
// SEND LIKE (Αποστολή Like)
// =========================================================================
async function sendLike(id) {
    const response = await fetch("api/like.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipe_id: id }),
    });

    const result = await response.json();
    if (result.success) {
        Swal.fire("Ευχαριστούμε!", "Το like σας καταχωρήθηκε.", "success");
        loadRecipes();
    } else {
        Swal.fire("Προσοχή", result.message, "warning");
    }
}

// =========================================================================
// SEND COMMENT (Αποστολή Σχολίου)
// =========================================================================
async function sendComment(id) {
    const text = document.getElementById(`commentInput_${id}`).value;
    if (!text) return;

    const response = await fetch("api/add_comment.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipe_id: id, comment_text: text }),
    });

    const result = await response.json();
    if (result.success) {
        loadRecipes();
    } else {
        Swal.fire("Σφάλμα", result.message, "error");
    }
}

// =========================================================================
// LOGIN (Σύνδεση Χρήστη)
// =========================================================================
document.getElementById("loginBtn").addEventListener("click", async () => {
    const user = document.getElementById("usernameInput").value;
    const pass = document.getElementById("passwordInput").value;

    if (!user || !pass) {
        Swal.fire("Προσοχή", "Συμπληρώστε username και κωδικό!", "warning");
        return;
    }

    const response = await fetch("api/login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password: pass }),
    });

    const data = await response.json();
    if (data.success) {
        Swal.fire("Καλώς ήρθες!", "Συνδεθήκατε επιτυχώς.", "success");
        document.getElementById("usernameInput").value = "";
        document.getElementById("passwordInput").value = "";
        checkAuthStatus();
    } else {
        Swal.fire("Αποτυχία", data.message, "error");
    }
});

// =========================================================================
// REGISTER (Εγγραφή Χρήστη)
// =========================================================================
document.getElementById("registerBtn").addEventListener("click", async () => {
    const user = document.getElementById("usernameInput").value;
    const email = document.getElementById("emailInput").value;
    const pass = document.getElementById("passwordInput").value;

    if (!user || !email || !pass) {
        Swal.fire("Προσοχή", "Συμπληρώστε username, email και κωδικό!", "warning");
        return;
    }

    const response = await fetch("api/register.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, email: email, password: pass }),
    });

    const data = await response.json();
    if (data.success) {
        Swal.fire("Επιτυχία!", "Ο λογαριασμός δημιουργήθηκε. Μπορείτε να συνδεθείτε.", "success");
    } else {
        Swal.fire("Αποτυχία", data.message, "error");
    }
});

// =========================================================================
// LOGOUT (Αποσύνδεση)
// =========================================================================
document.getElementById("logoutBtn").addEventListener("click", async () => {
    await fetch("api/logout.php");
    document.getElementById("usernameInput").value = "";
    document.getElementById("emailInput").value = "";
    document.getElementById("passwordInput").value = "";
    Swal.fire("Αντίο!", "Αποσυνδεθήκατε επιτυχώς.", "info");
    checkAuthStatus();
});

// =========================================================================
// ADD RECIPE (Ανέβασμα Συνταγής)
// =========================================================================
document.getElementById("addRecipeBtn").addEventListener("click", async () => {
    const title = document.getElementById("recipeTitleInput").value;
    const desc = document.getElementById("descInput").value;
    const ingredients = document.getElementById("ingredientsInput").value;
    const instructions = document.getElementById("instructionsInput").value;
    const imageFile = document.getElementById("imageInput").files[0];

    // Client-side Validation 
    if (!title || !desc || !ingredients || !instructions) {
        Swal.fire("Προσοχή", "Συμπλήρωσε τίτλο, περιγραφή, υλικά και εκτέλεση!", "warning");
        return;
    }

    let formData = new FormData();
    formData.append("title", title);
    formData.append("description", desc);
    formData.append("ingredients", ingredients);
    formData.append("instructions", instructions);
    if (imageFile) formData.append("image", imageFile);

    const response = await fetch("api/add_recipe.php", {
        method: "POST",
        body: formData, // Δεν βάζουμε Content-Type, το κάνει ο browser αυτόματα
    });

    const data = await response.json();
    if (data.success) {
        Swal.fire("Τέλεια!", "Η συνταγή σου ανέβηκε επιτυχώς!", "success");
        document.getElementById("recipeTitleInput").value = "";
        document.getElementById("descInput").value = "";
        document.getElementById("ingredientsInput").value = "";
        document.getElementById("instructionsInput").value = "";
        document.getElementById("imageInput").value = "";
        loadRecipes();
    } else {
        Swal.fire("Σφάλμα", data.message, "error");
    }
});

// =========================================================================
// ΕΚΚΙΝΗΣΗ ΕΦΑΡΜΟΓΗΣ
// =========================================================================
checkAuthStatus();