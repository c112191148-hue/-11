<?php
session_start();
require 'db.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => '請先登入後再儲存紀錄']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_id = $_SESSION['user_id'];
    $season = $_POST['season'] ?? '';

    if (empty($season)) {
        echo json_encode(['success' => false, 'message' => '分析結果不能為空']);
        exit;
    }

    try {
        $stmt = $pdo->prepare('INSERT INTO analysis_history (user_id, season) VALUES (?, ?)');
        if ($stmt->execute([$user_id, $season])) {
            echo json_encode(['success' => true, 'message' => '紀錄儲存成功']);
        } else {
            echo json_encode(['success' => false, 'message' => '儲存失敗，請稍後再試']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => '資料庫錯誤: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => '不支援此請求方法']);
}
?>