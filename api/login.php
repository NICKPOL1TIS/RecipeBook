<?php
session_start();
require 'db_connect.php';
header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);

$username = mysqli_real_escape_string($conn, $input['username']);
$pass = $input['password']; // Το password δεν χρειάζεται escape γιατί πάει στην password_verify, όχι στο SQL

// Αναζήτηση του χρήστη με βάση το username
$sql = "SELECT * FROM users WHERE username = '$username'";
$result = mysqli_query($conn, $sql);

// Έλεγχος αν βρέθηκε ο χρήστης
if ($row = mysqli_fetch_assoc($result)) {
    // Επαλήθευση του plain text κωδικού με τον hash που είναι αποθηκευμένος στη βάση
    if (password_verify($pass, $row['password'])) {
        // Επιτυχής σύνδεση: Αποθήκευση στοιχείων στο Session για να τον "θυμάται" ο server
        $_SESSION['user_id'] = $row['id'];
        $_SESSION['username'] = $row['username'];
        
        echo json_encode([
            'success' => true,
            'username' => $row['username']
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Λάθος κωδικός πρόσβασης.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Ο χρήστης δεν βρέθηκε.']);
}
?>