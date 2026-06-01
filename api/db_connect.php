<?php
// Ορισμός στοιχείων σύνδεσης για το τοπικό περιβάλλον του XAMPP
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "recipe_book_db"; // Το όνομα της βάσης που φτιάξαμε στο phpMyAdmin

// Άνοιγμα σύνδεσης με τη βιβλιοθήκη mysqli
$conn = mysqli_connect($host, $user, $pass, $dbname);

// Έλεγχος αν η σύνδεση απέτυχε (Defensive Programming)
if (!$conn) {
    die("Πρόβλημα Σύνδεσης: " . mysqli_connect_error());
}

// Ρύθμιση κωδικοποίησης σε utf8mb4 για να αποθηκεύονται σωστά τα Ελληνικά στη βάση
mysqli_set_charset($conn, "utf8mb4");
?>