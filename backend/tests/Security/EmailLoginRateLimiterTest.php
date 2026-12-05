<?php

namespace App\Tests\Security;

use App\Security\EmailLoginRateLimiter;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\RateLimiter\Storage\InMemoryStorage;
use Symfony\Component\Security\Http\SecurityRequestAttributes;

class EmailLoginRateLimiterTest extends TestCase
{
    private function limiter(): EmailLoginRateLimiter
    {
        $factory = new RateLimiterFactory(
            ['id' => 'login_per_email', 'policy' => 'sliding_window', 'limit' => 5, 'interval' => '15 minutes'],
            new InMemoryStorage(),
        );

        return new EmailLoginRateLimiter($factory);
    }

    private function request(string $email, string $ip = '10.0.0.1'): Request
    {
        $request = Request::create('/api/login', 'POST', server: ['REMOTE_ADDR' => $ip]);
        $request->attributes->set(SecurityRequestAttributes::LAST_USERNAME, $email);

        return $request;
    }

    public function testBlocksTheSixthAttemptOnTheSameEmail(): void
    {
        $limiter = $this->limiter();

        for ($i = 0; $i < 5; ++$i) {
            $this->assertTrue($limiter->consume($this->request('a@example.com'))->isAccepted());
        }
        $this->assertFalse($limiter->consume($this->request('a@example.com'))->isAccepted());
    }

    public function testEmailIsCaseAndSpaceInsensitive(): void
    {
        $limiter = $this->limiter();

        for ($i = 0; $i < 5; ++$i) {
            $limiter->consume($this->request('A@Example.com'));
        }
        $this->assertFalse($limiter->consume($this->request(' a@example.com '))->isAccepted());
    }

    public function testOtherAccountsBehindTheSameProxyIpAreNotBlocked(): void
    {
        $limiter = $this->limiter();

        for ($i = 0; $i < 6; ++$i) {
            $limiter->consume($this->request('a@example.com', '172.18.0.2'));
        }
        $this->assertTrue($limiter->consume($this->request('b@example.com', '172.18.0.2'))->isAccepted());
    }

    public function testResetAfterSuccessfulLoginRestoresAttempts(): void
    {
        $limiter = $this->limiter();

        for ($i = 0; $i < 5; ++$i) {
            $limiter->consume($this->request('a@example.com'));
        }
        $limiter->reset($this->request('a@example.com'));
        $this->assertTrue($limiter->consume($this->request('a@example.com'))->isAccepted());
    }
}
