<?php
// Difese del modulo pubblico (dal modello guard.php): controllo dell'origine, limiti agli invii, testo sospetto.
declare(strict_types=1);

// Gli header inoltrati li scrive chi manda la richiesta: contano solo dietro un proxy (indirizzo privato).
function indirizzoClient(array $server): string
{
    $remoto = (string)($server['REMOTE_ADDR'] ?? 'sconosciuto');
    if (filter_var($remoto, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
        $parti = explode(',', (string)($server['HTTP_X_FORWARDED_FOR'] ?? ''));
        $ultimo = trim((string)end($parti));
        if (filter_var($ultimo, FILTER_VALIDATE_IP)) {
            return $ultimo;
        }
    }
    return $remoto;
}

// $regole: elenco di [nome, massimo, secondi]. false se un limite è raggiunto, altrimenti conta l'invio.
// Se il contatore non è scrivibile si rifiuta. I file più vecchi di un giorno vengono cancellati.
function consumaLimite(string $cartella, array $regole): bool
{
    if (!is_dir($cartella) && !@mkdir($cartella, 0700, true) && !is_dir($cartella)) {
        return false;
    }
    $blocco = @fopen("$cartella/blocco", 'c');
    if (!$blocco || !flock($blocco, LOCK_EX)) {
        return false;
    }
    $ora = time();
    foreach (glob("$cartella/limite_*.json") ?: [] as $f) {
        if (filemtime($f) < $ora - 86400) {
            @unlink($f);
        }
    }
    $nuovi = [];
    $ok = true;
    foreach ($regole as [$nome, $massimo, $secondi]) {
        $file = "$cartella/limite_" . hash('sha256', $nome) . '.json';
        $invii = is_file($file) ? (json_decode((string)file_get_contents($file), true) ?: []) : [];
        $invii = array_values(array_filter($invii, static fn($t) => is_int($t) && $t > $ora - $secondi));
        if (count($invii) >= $massimo) {
            $ok = false;
            break;
        }
        $invii[] = $ora;
        $nuovi[$file] = $invii;
    }
    if ($ok) {
        foreach ($nuovi as $file => $invii) {
            $ok = file_put_contents($file, json_encode($invii)) !== false && $ok;
        }
    }
    flock($blocco, LOCK_UN);
    fclose($blocco);
    return $ok;
}

// Il browser manda Origin nelle richieste POST: se c'è, deve essere il sito stesso.
function origineAmmessa(array $server, string $sito): bool
{
    $origine = (string)($server['HTTP_ORIGIN'] ?? '');
    if ($origine === '') {
        return true;
    }
    $senzaWww = static fn(string $h): string => preg_replace('/^www\./', '', strtolower($h)) ?? '';
    $host = $senzaWww((string)parse_url($origine, PHP_URL_HOST));
    $ammessi = [(string)parse_url($sito, PHP_URL_HOST), (string)parse_url('http://' . ($server['HTTP_HOST'] ?? ''), PHP_URL_HOST)];
    return $host !== '' && in_array($host, array_map($senzaWww, $ammessi), true);
}

function sembraLinkOCodice(string $s): bool
{
    return (bool)preg_match('~[<>]|https?:|://|www\.|[a-z0-9-]{2,}\.(?:com|it|net|org|info|biz|ru|cn|io|co|eu|top|xyz|ly|me|link|click|shop|site|online)(?![a-z0-9])~iu', $s);
}
