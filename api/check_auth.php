<?php
// Ξεκινάμε πάντα το session στην αρχή του αρχείου πριν σταλεί οποιοδήποτε output
session_start();

// Δηλώνουμε στον browser ότι η απάντηση θα είναι σε μορφή JSON
header('Content-Type: application/json; charset=utf-8');

// Έλεγχος αν υπάρχει αποθηκευμένο user_id στο Session
if (isset($_SESSION['user_id'])) {
    // Ο χρήστης είναι συνδεδεμένος - Επιστρέφουμε true και το username για personalization στο UI
    echo json_encode([
        'logged_in' => true,
        'username' => $_SESSION['username']
    ]);
} else {
    // Ο χρήστης είναι επισκέπτης
    echo json_encode(['logged_in' => false]);
}
?>