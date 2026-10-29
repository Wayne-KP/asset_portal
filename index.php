<?php  

// App entry point: send the user to correct page
require __DIR__ . '/includes/bootstrap.php';

goToPage(isLoggedIn() ? 'dashboard.php' : 'login.php');