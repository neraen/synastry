<?php

namespace App\Tests\Controller\Api;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/**
 * Drives login, token refresh and the RevenueCat webhook through the real
 * kernel, so the firewalls, authenticators and access control are exercised.
 * Runs on a throwaway SQLite database with a generated key pair: it needs
 * neither a database server nor config/jwt/*.pem.
 */
class AuthFlowsTest extends WebTestCase
{
    private const PASSWORD = 'correct-horse';
    private const WEBHOOK_SECRET = 'webhook-test-secret';
    private const ENV_NAMES = ['DATABASE_URL', 'JWT_SECRET_KEY', 'JWT_PUBLIC_KEY', 'JWT_PASSPHRASE', 'REVENUECAT_WEBHOOK_SECRET'];

    private static string $workDir;
    /** Unique par test : le limiteur de connexion garde ses compteurs dans le cache entre deux tests. */
    private static string $email;
    private static array $previousEnv = [];

    private KernelBrowser $client;
    private User $user;

    public static function setUpBeforeClass(): void
    {
        self::$workDir = sys_get_temp_dir() . '/auth-flows-' . bin2hex(random_bytes(4));
        mkdir(self::$workDir);

        $key = openssl_pkey_new(['private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA]);
        openssl_pkey_export($key, $privatePem);
        file_put_contents(self::$workDir . '/private.pem', $privatePem);
        file_put_contents(self::$workDir . '/public.pem', openssl_pkey_get_details($key)['key']);

        $env = [
            'DATABASE_URL' => 'sqlite:///' . self::$workDir . '/test.db',
            'JWT_SECRET_KEY' => self::$workDir . '/private.pem',
            'JWT_PUBLIC_KEY' => self::$workDir . '/public.pem',
            'JWT_PASSPHRASE' => '',
            'REVENUECAT_WEBHOOK_SECRET' => self::WEBHOOK_SECRET,
        ];
        foreach (self::ENV_NAMES as $name) {
            self::$previousEnv[$name] = [$_ENV[$name] ?? null, $_SERVER[$name] ?? null];
            $_ENV[$name] = $_SERVER[$name] = $env[$name];
        }
    }

    public static function tearDownAfterClass(): void
    {
        foreach (self::$previousEnv as $name => [$env, $server]) {
            if ($env === null) { unset($_ENV[$name]); } else { $_ENV[$name] = $env; }
            if ($server === null) { unset($_SERVER[$name]); } else { $_SERVER[$name] = $server; }
        }
        array_map('unlink', glob(self::$workDir . '/*'));
        rmdir(self::$workDir);
    }

    protected function setUp(): void
    {
        $this->client = static::createClient();
        $container = static::getContainer();

        $em = $container->get(EntityManagerInterface::class);
        $schemaTool = new SchemaTool($em);
        $metadata = $em->getMetadataFactory()->getAllMetadata();
        $schemaTool->dropSchema($metadata);
        $schemaTool->createSchema($metadata);

        self::$email = 'flows-' . bin2hex(random_bytes(4)) . '@example.test';
        $this->user = new User();
        $this->user->setEmail(self::$email);
        $this->user->setPassword($container->get(UserPasswordHasherInterface::class)->hashPassword($this->user, self::PASSWORD));
        $em->persist($this->user);
        $em->flush();
    }

    private function postJson(string $uri, array $body, array $server = []): array
    {
        $this->client->request('POST', $uri, [], [], ['CONTENT_TYPE' => 'application/json'] + $server, json_encode($body));

        return json_decode($this->client->getResponse()->getContent(), true) ?? [];
    }

    private function login(): array
    {
        return $this->postJson('/api/login', ['username' => self::$email, 'password' => self::PASSWORD]);
    }

    private function assertStatus(int $expected): void
    {
        $this->assertSame($expected, $this->client->getResponse()->getStatusCode(), (string) $this->client->getResponse()->getContent());
    }

    public function testJsonLoginWithUsernameReturnsBothTokens(): void
    {
        $tokens = $this->login();

        $this->assertStatus(200);
        $this->assertNotEmpty($tokens['token'] ?? null);
        $this->assertNotEmpty($tokens['refresh_token'] ?? null);
    }

    public function testJsonLoginRejectsWrongPassword(): void
    {
        $this->postJson('/api/login', ['username' => self::$email, 'password' => 'nope']);

        $this->assertStatus(401);
    }

    public function testSixthFailedLoginOnTheSameEmailIsThrottled(): void
    {
        for ($i = 0; $i < 5; ++$i) {
            $body = $this->postJson('/api/login', ['username' => self::$email, 'password' => 'nope']);
            $this->assertStatus(401);
            $this->assertStringNotContainsStringIgnoringCase('too many', (string) ($body['message'] ?? ''));
        }

        // Bloqué, même avec le bon mot de passe.
        $body = $this->postJson('/api/login', ['username' => self::$email, 'password' => self::PASSWORD]);
        $this->assertStatus(401);
        $this->assertStringContainsStringIgnoringCase('too many', (string) ($body['message'] ?? ''));
        $this->assertArrayNotHasKey('token', $body);
    }

    public function testThrottlingOneEmailDoesNotBlockAnotherAccount(): void
    {
        $other = 'other-' . bin2hex(random_bytes(4)) . '@example.test';
        for ($i = 0; $i < 6; ++$i) {
            $this->postJson('/api/login', ['username' => $other, 'password' => 'nope']);
        }

        $this->assertNotEmpty($this->login()['token'] ?? null);
        $this->assertStatus(200);
    }

    public function testSuccessfulLoginsDoNotUseUpAttempts(): void
    {
        // Seuls les échecs sont comptés (comportement standard de Symfony) :
        // 4 échecs puis des connexions réussies restent possibles.
        for ($i = 0; $i < 4; ++$i) {
            $this->postJson('/api/login', ['username' => self::$email, 'password' => 'nope']);
        }
        for ($i = 0; $i < 3; ++$i) {
            $this->assertNotEmpty($this->login()['token'] ?? null);
            $this->assertStatus(200);
        }
    }

    public function testJsonLoginRequiresTheUsernameKey(): void
    {
        $this->postJson('/api/login', ['email' => self::$email, 'password' => self::PASSWORD]);

        $this->assertStatus(400);
    }

    public function testLoginTokenOpensProtectedRoute(): void
    {
        $tokens = $this->login();

        $this->client->request('GET', '/api/me', [], [], ['HTTP_AUTHORIZATION' => 'Bearer ' . $tokens['token']]);

        $this->assertStatus(200);
    }

    public function testProtectedRouteRejectsAnonymousRequest(): void
    {
        $this->client->request('GET', '/api/me');

        $this->assertStatus(401);
    }

    public function testRefreshReturnsAWorkingToken(): void
    {
        $refreshed = $this->postJson('/api/token/refresh', ['refresh_token' => $this->login()['refresh_token']]);

        $this->assertStatus(200);
        $this->assertNotEmpty($refreshed['refresh_token'] ?? null);

        $this->client->request('GET', '/api/me', [], [], ['HTTP_AUTHORIZATION' => 'Bearer ' . $refreshed['token']]);
        $this->assertStatus(200);
    }

    public function testRefreshRejectsUnknownToken(): void
    {
        $this->postJson('/api/token/refresh', ['refresh_token' => 'unknown']);

        $this->assertStatus(401);
    }

    public function testWebhookReachesControllerWithoutJwtAndActivatesPremium(): void
    {
        $this->postJson('/api/webhooks/revenuecat', ['event' => [
            'type' => 'INITIAL_PURCHASE',
            'app_user_id' => (string) $this->user->getId(),
            'expiration_at_ms' => (time() + 86400) * 1000,
        ]], ['HTTP_AUTHORIZATION' => 'Bearer ' . self::WEBHOOK_SECRET]);

        $this->assertStatus(200);

        $em = static::getContainer()->get(EntityManagerInterface::class);
        $em->clear();
        $this->assertTrue($em->find(User::class, $this->user->getId())->isPremium());
    }

    public function testWebhookRejectsWrongSecret(): void
    {
        $this->postJson('/api/webhooks/revenuecat', ['event' => [
            'type' => 'INITIAL_PURCHASE',
            'app_user_id' => (string) $this->user->getId(),
        ]], ['HTTP_AUTHORIZATION' => 'Bearer wrong']);

        $this->assertStatus(401);
        $this->assertSame(['error' => 'Unauthorized'], json_decode($this->client->getResponse()->getContent(), true));
    }
}
