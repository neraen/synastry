<?php

namespace App\Security;

use Symfony\Component\HttpFoundation\RateLimiter\AbstractRequestRateLimiter;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\Security\Http\SecurityRequestAttributes;

/**
 * Limite les échecs de connexion par adresse e-mail, et non par IP.
 *
 * Derrière le proxy Coolify, aucun proxy de confiance n'est déclaré : toutes
 * les requêtes arrivent avec l'IP du proxy. Une limite par IP bloquerait donc
 * tout le monde d'un coup. La clé e-mail protège chaque compte contre le
 * forçage de mot de passe sans ce risque.
 */
final class EmailLoginRateLimiter extends AbstractRequestRateLimiter
{
    public function __construct(private RateLimiterFactory $loginPerEmailLimiter)
    {
    }

    protected function getLimiters(Request $request): array
    {
        $username = (string) $request->attributes->get(SecurityRequestAttributes::LAST_USERNAME, '');

        return [$this->loginPerEmailLimiter->create(self::key($username))];
    }

    public static function key(string $email): string
    {
        return mb_strtolower(trim($email));
    }
}
