<?php
require 'db_connect.php'; // Φέρνουμε τη σύνδεση με τη βάση δεδομένων
header('Content-Type: application/json; charset=utf-8');

// Διαβάζουμε τα raw JSON δεδομένα που έστειλε η JavaScript και τα μετατρέπουμε σε PHP array
$input = json_decode(file_get_contents('php://input'), true);

// Καθαρισμός δεδομένων (SQL Injection Protection) με τη mysqli_real_escape_string
$username = mysqli_real_escape_string($conn, $input['username']);
$email = mysqli_real_escape_string($conn, $input['email']);
$bio = mysqli_real_escape_string($conn, $input['bio'] ?? '');
$pass = $input['password'];

// Κρυπτογράφηση κωδικού (Μονόδρομο Hashing με bcrypt) - Ποτέ plain text στη βάση!
$hashed_password = password_hash($pass, PASSWORD_DEFAULT);

// Εισαγωγή του νέου χρήστη στη βάση δεδομένων
$sql = "INSERT INTO users (username, email, password, bio) VALUES ('$username', '$email', '$hashed_password', '$bio')";

if (mysqli_query($conn, $sql)) {
    echo json_encode(['success' => true]);
} else {
    // Αν αποτύχει, συνήθως σημαίνει ότι το username ή το email χρησιμοποιείται ήδη (UNIQUE constraints)
    echo json_encode([
        'success' => false,
        'message' => 'Το όνομα χρήστη ή το email χρησιμοποιείται ήδη.'
    ]);
}
?>