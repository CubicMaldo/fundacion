<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

const MONTO_MINIMO_COP = 5000;
const MONTO_MAXIMO_COP = 20000000;

function responder(int $status, array $cuerpo): never
{
    http_response_code($status);
    echo json_encode($cuerpo, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function config(string $clave): string
{
    static $archivo = null;
    if ($archivo === null) {
        $ruta = __DIR__ . '/.wompi-config.php';
        $archivo = is_file($ruta) ? (array) require $ruta : [];
    }
    $valor = getenv($clave);
    return is_string($valor) && $valor !== '' ? $valor : (string) ($archivo[$clave] ?? '');
}

function apiBase(string $llavePublica): string
{
    return str_starts_with($llavePublica, 'pub_prod_')
        ? 'https://production.wompi.co/v1'
        : 'https://sandbox.wompi.co/v1';
}

function firmaIntegridad(string $referencia, int $montoEnCentavos, string $moneda, string $secreto): string
{
    return hash('sha256', $referencia . $montoEnCentavos . $moneda . $secreto);
}

function valorEnRuta(array $datos, string $ruta): string
{
    $actual = $datos;
    foreach (explode('.', $ruta) as $parte) {
        if (!is_array($actual) || !array_key_exists($parte, $actual)) {
            return '';
        }
        $actual = $actual[$parte];
    }
    return is_scalar($actual) ? (string) $actual : '';
}

function crearCheckout(): never
{
    $llavePublica = config('WOMPI_PUBLIC_KEY');
    $secretoIntegridad = config('WOMPI_INTEGRITY_SECRET');
    if ($llavePublica === '' || $secretoIntegridad === '') {
        responder(503, ['ok' => false, 'error' => 'Las donaciones en línea no están configuradas.']);
    }

    $datos = json_decode((string) file_get_contents('php://input'), true);
    $monto = is_array($datos) ? ($datos['monto'] ?? null) : null;
    if (!is_int($monto) || $monto < MONTO_MINIMO_COP || $monto > MONTO_MAXIMO_COP) {
        responder(400, ['ok' => false, 'error' => 'El monto de la donación no es válido.']);
    }

    $referencia = 'DON-' . gmdate('YmdHis') . '-' . bin2hex(random_bytes(4));
    $montoEnCentavos = $monto * 100;
    $esquema = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host = (string) ($_SERVER['HTTP_HOST'] ?? 'funasf.org');

    $url = 'https://checkout.wompi.co/p/?' . http_build_query([
        'public-key' => $llavePublica,
        'currency' => 'COP',
        'amount-in-cents' => $montoEnCentavos,
        'reference' => $referencia,
        'signature:integrity' => firmaIntegridad($referencia, $montoEnCentavos, 'COP', $secretoIntegridad),
        'redirect-url' => "{$esquema}://{$host}/donar/resultado",
    ]);

    responder(200, ['ok' => true, 'url' => $url, 'referencia' => $referencia]);
}

function consultarTransaccion(): never
{
    $id = (string) ($_GET['id'] ?? '');
    if (!preg_match('/^[A-Za-z0-9-]{5,64}$/', $id)) {
        responder(400, ['ok' => false, 'error' => 'Identificador de transacción inválido.']);
    }
    $llavePublica = config('WOMPI_PUBLIC_KEY');
    if ($llavePublica === '') {
        responder(503, ['ok' => false, 'error' => 'Las donaciones en línea no están configuradas.']);
    }

    $curl = curl_init(apiBase($llavePublica) . '/transactions/' . rawurlencode($id));
    curl_setopt_array($curl, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10]);
    $respuesta = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);

    if (!is_string($respuesta) || $status >= 500 || $status === 0) {
        responder(502, ['ok' => false, 'error' => 'No pudimos consultar Wompi. Intenta de nuevo en unos minutos.']);
    }
    $cuerpo = json_decode($respuesta, true);
    $transaccion = is_array($cuerpo) ? ($cuerpo['data'] ?? null) : null;
    if ($status === 404 || !is_array($transaccion)) {
        responder(404, ['ok' => false, 'error' => 'No encontramos esta transacción.']);
    }

    responder(200, [
        'ok' => true,
        'id' => (string) $transaccion['id'],
        'estado' => (string) $transaccion['status'],
        'montoEnCentavos' => (int) $transaccion['amount_in_cents'],
        'referencia' => (string) $transaccion['reference'],
        'metodo' => (string) ($transaccion['payment_method_type'] ?? ''),
        'fecha' => (string) ($transaccion['created_at'] ?? ''),
    ]);
}

function recibirEvento(): never
{
    $secretoEventos = config('WOMPI_EVENTS_SECRET');
    if ($secretoEventos === '') {
        responder(503, ['ok' => false]);
    }

    $evento = json_decode((string) file_get_contents('php://input'), true);
    $firma = is_array($evento) ? ($evento['signature'] ?? null) : null;
    if (!is_array($firma) || !is_array($firma['properties'] ?? null) || !is_array($evento['data'] ?? null)) {
        responder(400, ['ok' => false]);
    }

    $cadena = '';
    foreach ($firma['properties'] as $propiedad) {
        $cadena .= valorEnRuta($evento['data'], (string) $propiedad);
    }
    $cadena .= (string) ($evento['timestamp'] ?? $firma['timestamp'] ?? '') . $secretoEventos;
    $recibido = strtolower((string) ($_SERVER['HTTP_X_EVENT_CHECKSUM'] ?? $firma['checksum'] ?? ''));

    if (!hash_equals(hash('sha256', $cadena), $recibido)) {
        responder(401, ['ok' => false]);
    }

    $transaccion = $evento['data']['transaction'] ?? [];
    $logsDir = __DIR__ . '/logs';
    if (!is_dir($logsDir)) {
        @mkdir($logsDir, 0750, true);
        @file_put_contents($logsDir . '/.htaccess', "Require all denied\n");
    }
    @file_put_contents(
        $logsDir . '/donaciones-' . gmdate('Y-m') . '.jsonl',
        json_encode([
            'recibido' => gmdate('c'),
            'evento' => $evento['event'] ?? '',
            'ambiente' => $evento['environment'] ?? '',
            'transaccion' => $transaccion,
        ], JSON_UNESCAPED_UNICODE) . PHP_EOL,
        FILE_APPEND | LOCK_EX
    );

    if (($evento['event'] ?? '') === 'transaction.updated' && ($transaccion['status'] ?? '') === 'APPROVED') {
        $monto = number_format(((int) ($transaccion['amount_in_cents'] ?? 0)) / 100, 0, ',', '.');
        $referencia = (string) ($transaccion['reference'] ?? '');
        $correo = (string) ($transaccion['customer_email'] ?? '');
        @mail(
            'info@funasf.org',
            '=?UTF-8?B?' . base64_encode("Donación aprobada por \${$monto} COP") . '?=',
            "Referencia: {$referencia}\nMonto: \${$monto} COP\nCorreo del donante: {$correo}\nAmbiente: " . ($evento['environment'] ?? ''),
            "Content-Type: text/plain; charset=UTF-8\r\nFrom: FUNASF Notificaciones <no-reply@funasf.org>"
        );
    }

    responder(200, ['ok' => true]);
}

$accion = (string) ($_GET['accion'] ?? '');
$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

match (true) {
    $accion === 'checkout' && $metodo === 'POST' => crearCheckout(),
    $accion === 'transaccion' && $metodo === 'GET' => consultarTransaccion(),
    $accion === 'eventos' && $metodo === 'POST' => recibirEvento(),
    default => responder(405, ['ok' => false, 'error' => 'Acción no permitida.']),
};
