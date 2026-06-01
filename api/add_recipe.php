<?php
session_start();
require 'db_connect.php';
header('Content-Type: application/json; charset=utf-8');

// 1. Έλεγχος Ασφάλειας (Authentication Check)
if (!isset($_SESSION['user_id'])) {
    http_response_code(403); // Unauthorized
    echo json_encode(['success' => false, 'message' => 'Πρέπει να συνδεθείτε.']);
    exit;
}

// 2. Λήψη και Καθαρισμός Δεδομένων
$title = mysqli_real_escape_string($conn, $_POST['title']);
$desc = mysqli_real_escape_string($conn, $_POST['description']);
$ingredients = mysqli_real_escape_string($conn, $_POST['ingredients']);
$instructions = mysqli_real_escape_string($conn, $_POST['instructions']);
$user_id = $_SESSION['user_id']; 

// 3. Διαχείριση Ανεβάσματος Εικόνας (File Upload)
$imageName = "";
if (isset($_FILES['image']) && $_FILES['image']['error'] === 0) {
    $imageName = time() . '_' . basename($_FILES['image']['name']);
    $destPath = '../uploads/' . $imageName;
    
    if (!move_uploaded_file($_FILES['image']['tmp_name'], $destPath)) {
        echo json_encode(['success' => false, 'message' => 'Αποτυχία αποθήκευσης εικόνας.']);
        exit;
    }
}

// 4. Αποθήκευση στη Βάση
$sql = "INSERT INTO recipes (user_id, title, description, ingredients, instructions, image_path) 
        VALUES ('$user_id', '$title', '$desc', '$ingredients', '$instructions', '$imageName')";

if (mysqli_query($conn, $sql)) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'Σφάλμα αποθήκευσης στη βάση.']);
}
?>