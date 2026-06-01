<?php
require 'db_connect.php'; // Σύνδεση με τη βάση
header('Content-Type: application/json; charset=utf-8'); // Επιστροφή JSON

$recipes = []; // Αρχικοποίηση του τελικού πίνακα

// Κύριο Query: Παίρνουμε όλες τις συνταγές και το username του δημιουργού τους
$sql = "SELECT recipes.*, users.username 
        FROM recipes 
        JOIN users ON recipes.user_id = users.id 
        ORDER BY recipes.id DESC";

$result = mysqli_query($conn, $sql);

while ($row = mysqli_fetch_assoc($result)) {
    $recipe_id = $row['id'];
    $row['comments'] = []; // Αρχικοποίηση πίνακα σχολίων για τη JS
    
    // Query Σχολίων: Φέρνουμε τα σχόλια της συγκεκριμένης συνταγής
    $sql_comments = "SELECT comments.comment_text, users.username 
                     FROM comments 
                     JOIN users ON comments.user_id = users.id 
                     WHERE comments.recipe_id = '$recipe_id' 
                     ORDER BY comments.created_at ASC";
                     
    $res_comments = mysqli_query($conn, $sql_comments);
    while ($comment = mysqli_fetch_assoc($res_comments)) {
        $row['comments'][] = $comment; 
    }
    
    // Query Likes: Μετράμε πόσα likes έχει η συνταγή
    $sql_likes = "SELECT COUNT(*) AS total_likes FROM likes WHERE recipe_id = '$recipe_id'";
    $res_likes = mysqli_query($conn, $sql_likes);
    $likes_row = mysqli_fetch_assoc($res_likes);
    
    $row['likes'] = (int) $likes_row['total_likes'];
    
    $recipes[] = $row; 
}

echo json_encode($recipes); // Αποστολή των δεδομένων στη JavaScript
?>