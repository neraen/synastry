<?php

namespace App\Tests\Controller\Admin;

use App\Controller\Admin\AdminAuthController;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use PHPUnit\Framework\TestCase;
use Symfony\Component\DependencyInjection\Container;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\RateLimiter\Storage\InMemoryStorage;

class AdminAuthControllerTest extends TestCase
{
    private function controller(?User $user, bool $passwordValid): AdminAuthController
    {
        $repo = $this->createMock(EntityRepository::class);
        $repo->method('findOneBy')->willReturn($user);
        $em = $this->createMock(EntityManagerInterface::class);
        $em->method('getRepository')->willReturn($repo);

        $hasher = $this->createMock(UserPasswordHasherInterface::class);
        $hasher->method('isPasswordValid')->willReturn($passwordValid);

        $jwt = $this->createMock(JWTTokenManagerInterface::class);
        $jwt->method('create')->willReturn('token');

        $factory = new RateLimiterFactory(
            ['id' => 'login_per_email', 'policy' => 'sliding_window', 'limit' => 5, 'interval' => '15 minutes'],
            new InMemoryStorage(),
        );

        $controller = new AdminAuthController($em, $hasher, $jwt, $factory);
        $controller->setContainer(new Container());

        return $controller;
    }

    private function login(AdminAuthController $controller, string $email = 'admin@example.com'): int
    {
        $request = Request::create('/api/admin/login', 'POST', [], [], [], [], json_encode(['email' => $email, 'password' => 'x']));

        return $controller->login($request)->getStatusCode();
    }

    public function testSixthWrongPasswordIsRejectedWith429(): void
    {
        $controller = $this->controller(null, false);

        for ($i = 0; $i < 5; ++$i) {
            $this->assertSame(401, $this->login($controller));
        }
        $this->assertSame(429, $this->login($controller));
        $this->assertSame(401, $this->login($controller, 'other@example.com'));
    }

    public function testValidAdminLoginStillWorks(): void
    {
        $admin = $this->createMock(User::class);
        $admin->method('getPassword')->willReturn('hash');
        $admin->method('getRoles')->willReturn(['ROLE_ADMIN']);

        $this->assertSame(200, $this->login($this->controller($admin, true)));
    }
}
