<?php
session_start(); // Ανοίγουμε το session για να αποκτήσουμε πρόσβαση σε αυτό και να το σβήσουμε

session_unset();    // Αδειάζει όλες τις μεταβλητές του Session από τη μνήμη RAM
session_destroy();  // Διαγράφει το αρχείο του Session εντελώς από τον server

header('Content-Type: application/json; charset=utf-8');
echo json_encode(['success' => true]);
?>