<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/config.php';

function sendResponse(bool $success, string $message, $data = null, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data'    => $data,
    ]);
    exit;
}

function getJsonInput(): array
{
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw ?: '', true);
    return is_array($decoded) ? $decoded : [];
}

function validateStudentPayload(array $input): array
{
    $requiredFields = [
        'full_name'   => 'Full name',
        'roll_number' => 'Roll number',
        'dob'         => 'Date of birth',
        'email'       => 'Email address',
        'phone'       => 'Phone number',
        'gender'      => 'Gender',
        'course'      => 'Course',
        'semester'    => 'Semester',
        'address'     => 'Address',
    ];

    $clean = [];
    foreach ($requiredFields as $key => $label) {
        $value = trim((string)($input[$key] ?? ''));
        if ($value === '') {
            sendResponse(false, "{$label} is required.", null, 422);
        }
        $clean[$key] = $value;
    }

    if (!filter_var($clean['email'], FILTER_VALIDATE_EMAIL)) {
        sendResponse(false, 'Please provide a valid email address.', null, 422);
    }

    if (!preg_match('/^[0-9]{10}$/', $clean['phone'])) {
        sendResponse(false, 'Phone number must be exactly 10 digits.', null, 422);
    }

    $clean['roll_number'] = strtoupper($clean['roll_number']);
    return $clean;
}

try {
    $pdo = getDbConnection();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    switch ($method) {
        case 'GET':
            $stmt = $pdo->query('SELECT * FROM students ORDER BY id DESC');
            $students = $stmt->fetchAll();
            sendResponse(true, 'Students fetched successfully.', $students);
            break;

        case 'POST':
            $input = getJsonInput();
            $data = validateStudentPayload($input);

            $sql = 'INSERT INTO students (full_name, roll_number, dob, email, phone, gender, course, semester, address)
                    VALUES (:full_name, :roll_number, :dob, :email, :phone, :gender, :course, :semester, :address)';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($data);

            sendResponse(true, 'Student registered successfully.', ['id' => (int)$pdo->lastInsertId()], 201);
            break;

        case 'PUT':
            $input = getJsonInput();
            $id = (int)($input['id'] ?? 0);
            if ($id <= 0) {
                sendResponse(false, 'Valid student ID is required for update.', null, 422);
            }

            $data = validateStudentPayload($input);
            $data['id'] = $id;

            $sql = 'UPDATE students
                    SET full_name = :full_name,
                        roll_number = :roll_number,
                        dob = :dob,
                        email = :email,
                        phone = :phone,
                        gender = :gender,
                        course = :course,
                        semester = :semester,
                        address = :address
                    WHERE id = :id';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($data);

            sendResponse(true, 'Student details updated successfully.');
            break;

        case 'DELETE':
            $id = (int)($_GET['id'] ?? 0);
            if ($id <= 0) {
                sendResponse(false, 'Valid student ID is required for deletion.', null, 422);
            }

            $stmt = $pdo->prepare('DELETE FROM students WHERE id = :id');
            $stmt->execute(['id' => $id]);

            if ($stmt->rowCount() === 0) {
                sendResponse(false, 'Student record not found.', null, 404);
            }

            sendResponse(true, 'Student deleted successfully.');
            break;

        default:
            sendResponse(false, 'Method not allowed.', null, 405);
    }
} catch (PDOException $e) {
    if ((int)$e->getCode() === 23000) {
        sendResponse(false, 'A student with this Roll Number or Email already exists.', null, 409);
    }
    sendResponse(false, 'Database error: ' . $e->getMessage(), null, 500);
}
