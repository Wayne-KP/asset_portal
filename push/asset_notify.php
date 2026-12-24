<?php
/**
 * Push notification to the subcon who assigned to the newly work request created.
 * A push that fails is logged and never stops the approval or rejection.
 */
if (!function_exists('ap_push')) {

    function ap_push($userId, $message, $wrId)
    {
        try {
            if (!function_exists('ap_push_notify')) {
                $dir = dirname(__DIR__);
                if (!is_file($dir . '/push/services/push_service.php')) {
                    error_log('Asset push: asset_portal not found at ' . $dir);
                    return;
                }
                if (!defined('AP_SEND_PUSH')) {
                    require_once $dir . '/includes/config.php';
                }
                require_once $dir . '/push/services/push_service.php';
            }

            // Need to rename this change to asset portal
            $url = 'https://' . $_SERVER['HTTP_HOST'] . AP_APP_URL . '/login.php';
            ap_push_notify((int) $userId, 'Asset', $message, $url);
        } catch (Exception $e) {
            error_log('Asset push failed: ' . $e->getMessage());
        } catch (Throwable $e) {
            error_log('Asset push failed: ' . $e->getMessage());
        }
    }
}